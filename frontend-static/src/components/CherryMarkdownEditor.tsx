import React, { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { uploadAdminImage } from '../lib/api/adminImages';

type CherryMarkdownEditorProps = {
  value: string;
  onChange?: (value: string) => void;
};

export type CherryMarkdownEditorHandle = {
  getMarkdown: () => string | null;
  isReady: () => boolean;
};

type CherryCtor = new (options: Record<string, unknown>) => CherryInstance;

type CherryInstance = {
  setValue: (value: string) => void;
  getMarkdown: () => string;
  destroy: () => void;
  insert?: (content: string, isSelect?: boolean, anchor?: [number, number] | false, focus?: boolean) => void;
  editor?: {
    replaceSelection?: (text: string) => void;
  };
};

declare global {
  interface Window {
    Cherry?: CherryCtor;
  }
}

let cherryResourcePromise: Promise<void> | null = null;

function normalizeMarkdown(value: string) {
  return value.replace(/\r\n/g, '\n');
}

function imageAlt(file: File) {
  const name = file.name.replace(/\.[^.]+$/, '').trim();
  const sanitized = name
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return sanitized || '图片';
}

async function uploadImageToMarkdown(file: File) {
  const image = await uploadAdminImage(file);
  return {
    url: image.url,
    alt: imageAlt(file),
  };
}

function buildImageMarkdown(url: string, alt: string) {
  return `![${alt}](${url})\n\n`;
}

function tryInsertMarkdown(instance: CherryInstance | null, markdown: string) {
  if (!instance) {
    return false;
  }
  if (typeof instance.insert === 'function') {
    instance.insert(markdown, false, false, true);
    return true;
  }
  if (typeof instance.editor?.replaceSelection === 'function') {
    instance.editor.replaceSelection(markdown);
    return true;
  }
  return false;
}

function notifyUploadFailure(error: unknown) {
  console.error('Cherry image upload failed:', error);
  if (typeof window !== 'undefined') {
    window.alert(error instanceof Error ? error.message : '图片上传失败，请稍后重试。');
  }
}

function createFileUploadHandler(editorRef: React.RefObject<CherryInstance | null>) {
  return (file: File, callback: (url: string, params?: Record<string, unknown>) => void) => {
    void uploadImageToMarkdown(file)
      .then(({ url, alt }) => {
        tryInsertMarkdown(editorRef.current, buildImageMarkdown(url, alt));
        callback(url, { name: alt });
      })
      .catch((error) => {
        notifyUploadFailure(error);
      });
  };
}

function createFileUploadMultiHandler(editorRef: React.RefObject<CherryInstance | null>) {
  return (files: File[], callback: (items: Array<{ url: string; params?: Record<string, unknown> }>) => void) => {
    void Promise.allSettled(files.map((file) => uploadImageToMarkdown(file)))
      .then((results) => {
        const successItems = results
          .filter((result): result is PromiseFulfilledResult<{ url: string; alt: string }> => result.status === 'fulfilled')
          .map(({ value }) => ({ url: value.url, params: { name: value.alt }, alt: value.alt }));

        if (successItems.length > 0) {
          const markdown = successItems.map((item) => buildImageMarkdown(item.url, item.alt)).join('');
          tryInsertMarkdown(editorRef.current, markdown);
          callback(successItems.map(({ url, params }) => ({ url, params })));
        }

        if (results.some((result) => result.status === 'rejected')) {
          notifyUploadFailure(new Error(successItems.length > 0 ? '部分图片上传失败' : '图片上传失败，请稍后重试。'));
        }
      });
  };
}

function createUploadHandlers(editorRef: React.RefObject<CherryInstance | null>) {
  return {
    fileUpload: createFileUploadHandler(editorRef),
    fileUploadMulti: createFileUploadMultiHandler(editorRef),
  };
}

const noopUploadHandlers = {
  fileUpload: (() => undefined) as ReturnType<typeof createFileUploadHandler>,
  fileUploadMulti: (() => undefined) as ReturnType<typeof createFileUploadMultiHandler>,
};

function getUploadHandlers(editorRef: React.RefObject<CherryInstance | null>) {
  return editorRef.current ? createUploadHandlers(editorRef) : noopUploadHandlers;
}

function normalizeUploadedImageSpacing(value: string) {
  return normalizeMarkdown(value).replace(/(!\[[^\]]*\]\([^\)]+\))(?!\n)(?=\S)/g, '$1\n\n');
}

function createChangeBridge() {
  return {
    onAfterChange(instance: CherryInstance | null, value: string) {
      if (!instance) {
        return value;
      }
      const currentMarkdown = instance.getMarkdown();
      const normalized = normalizeUploadedImageSpacing(currentMarkdown);
      if (normalized !== currentMarkdown) {
        instance.setValue(normalized);
        return normalized;
      }
      return currentMarkdown;
    },
  };
}

function loadStyle() {
  const styleId = 'cherry-editor-style';
  if (document.getElementById(styleId)) {
    return;
  }
  const link = document.createElement('link');
  link.id = styleId;
  link.rel = 'stylesheet';
  link.href = '/editor-lab/cherry-markdown.min.css';
  document.head.appendChild(link);
}

function markScriptState(script: HTMLScriptElement, key: 'loaded' | 'failed') {
  script.dataset[key] = 'true';
}

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.Cherry) {
      resolve();
      return;
    }

    const scriptId = 'cherry-editor-script';
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existing) {
      const alreadyFinished = existing.dataset.loaded === 'true' || existing.dataset.failed === 'true';
      if (alreadyFinished && !window.Cherry) {
        existing.remove();
      } else {
        existing.addEventListener('load', () => {
          if (window.Cherry) {
            resolve();
            return;
          }
          existing.remove();
          reject(new Error('Cherry script loaded but window.Cherry is unavailable'));
        }, { once: true });
        existing.addEventListener('error', () => reject(new Error('failed to load Cherry script')), { once: true });
        return;
      }
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = '/editor-lab/cherry-markdown.js';
    script.async = true;
    script.onload = () => {
      markScriptState(script, 'loaded');
      if (window.Cherry) {
        resolve();
        return;
      }
      script.remove();
      reject(new Error('Cherry script loaded but window.Cherry is unavailable'));
    };
    script.onerror = () => {
      markScriptState(script, 'failed');
      reject(new Error('failed to load Cherry script'));
    };
    document.body.appendChild(script);
  });
}

function ensureCherryResources() {
  if (!cherryResourcePromise) {
    cherryResourcePromise = Promise.resolve()
      .then(() => {
        loadStyle();
        return loadScript();
      })
      .catch((error) => {
        cherryResourcePromise = null;
        throw error;
      });
  }
  return cherryResourcePromise;
}

function createCherryOptions(
  rootId: string,
  value: string,
  uploadHandlers: ReturnType<typeof getUploadHandlers>,
  changeBridge: ReturnType<typeof createChangeBridge>,
  onChange?: (value: string) => void,
) {
  let instance: CherryInstance | null = null;

  return {
    options: {
      id: rootId,
      value,
      editor: {
        defaultModel: 'edit&preview',
      },
      toolbars: {
        toolbar: ['bold', 'italic', 'strikethrough', '|', 'header', 'list', 'code', 'link', 'image', 'togglePreview'],
      },
      fileUpload: uploadHandlers.fileUpload,
      callback: {
        fileUploadMulti: uploadHandlers.fileUploadMulti,
        afterChange: () => {
          const nextMarkdown = changeBridge.onAfterChange(instance, value);
          onChange?.(nextMarkdown);
        },
      },
    },
    bind(instanceRef: CherryInstance) {
      instance = instanceRef;
    },
  };
}

function shouldSyncEditor(editor: CherryInstance | null, nextValue: string) {
  if (!editor) {
    return false;
  }
  return normalizeMarkdown(editor.getMarkdown()) !== normalizeMarkdown(nextValue);
}

export const CherryMarkdownEditor = forwardRef<CherryMarkdownEditorHandle, CherryMarkdownEditorProps>(function CherryMarkdownEditor({ value, onChange }, ref) {
  const generatedId = useId().replace(/:/g, '-');
  const runtimeId = useMemo(() => `cherry-editor-runtime-${generatedId}`, [generatedId]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<CherryInstance | null>(null);
  const latestValueRef = useRef(value);
  const latestOnChangeRef = useRef(onChange);
  const uploadHandlersRef = useRef<ReturnType<typeof getUploadHandlers> | null>(null);
  const changeBridgeRef = useRef<ReturnType<typeof createChangeBridge> | null>(null);
  const [resourceError, setResourceError] = useState(false);

  if (!uploadHandlersRef.current) {
    uploadHandlersRef.current = getUploadHandlers(editorRef);
  }
  if (!changeBridgeRef.current) {
    changeBridgeRef.current = createChangeBridge();
  }

  latestValueRef.current = value;
  latestOnChangeRef.current = onChange;

  useImperativeHandle(ref, () => ({
    getMarkdown: () => editorRef.current?.getMarkdown() ?? null,
    isReady: () => editorRef.current !== null,
  }), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    let disposed = false;

    void ensureCherryResources()
      .then(() => {
        if (disposed || !window.Cherry) {
          return;
        }

        setResourceError(false);

        if (!editorRef.current) {
          const binding = createCherryOptions(
            runtimeId,
            latestValueRef.current,
            uploadHandlersRef.current!,
            changeBridgeRef.current!,
            (markdown) => {
              latestOnChangeRef.current?.(markdown);
            },
          );
          const instance = new window.Cherry(binding.options);
          binding.bind(instance);
          editorRef.current = instance;
          return;
        }

        if (shouldSyncEditor(editorRef.current, latestValueRef.current)) {
          editorRef.current.setValue(latestValueRef.current);
        }
      })
      .catch((error) => {
        setResourceError(true);
        console.error('Cherry editor mount failed:', error);
      });

    return () => {
      disposed = true;
      editorRef.current?.destroy();
      editorRef.current = null;
    };
  }, [runtimeId]);

  useEffect(() => {
    if (shouldSyncEditor(editorRef.current, value)) {
      editorRef.current?.setValue(value);
    }
  }, [value]);

  return (
    <>
      {resourceError ? <div className="admin-notice admin-notice-error">编辑器资源加载失败，请刷新后重试。</div> : null}
      <div id={runtimeId} ref={rootRef} className="cherry-shell" />
    </>
  );
});
