import React, { createRef } from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CherryMarkdownEditor, type CherryMarkdownEditorHandle } from './CherryMarkdownEditor';

const instances: FakeCherry[] = [];
const uploadResults: Array<{ url: string; markdown: string }> = [];

vi.mock('../lib/api/adminImages', () => ({
  uploadAdminImage: vi.fn(async (file: File) => {
    const result = {
      url: `/uploads/${file.name}`,
      markdown: `![图片](/uploads/${file.name})`,
    };
    uploadResults.push(result);
    return result;
  }),
}));

class FakeCherry {
  value: string;
  destroyed = false;
  setValueCalls: string[] = [];
  options: Record<string, unknown>;

  constructor(options: Record<string, unknown>) {
    this.options = options;
    this.value = String(options.value ?? '');
    instances.push(this);
  }

  setValue(value: string) {
    this.value = value;
    this.setValueCalls.push(value);
  }

  getMarkdown() {
    return this.value;
  }

  destroy() {
    this.destroyed = true;
  }
}

describe('CherryMarkdownEditor', () => {
  beforeEach(() => {
    instances.length = 0;
    uploadResults.length = 0;
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    window.Cherry = FakeCherry as never;
  });

  afterEach(() => {
    delete window.Cherry;
    vi.clearAllMocks();
  });

  it('initializes Cherry once and syncs later value updates through setValue', async () => {
    const ref = createRef<CherryMarkdownEditorHandle>();

    const view = render(<CherryMarkdownEditor ref={ref} value="alpha" />);

    await act(async () => {
      await Promise.resolve();
    });

    expect(instances).toHaveLength(1);
    expect(instances[0].getMarkdown()).toBe('alpha');

    view.rerender(<CherryMarkdownEditor ref={ref} value="beta" />);

    await act(async () => {
      await Promise.resolve();
    });

    expect(instances).toHaveLength(1);
    expect(instances[0].setValueCalls).toEqual(['beta']);
    expect(ref.current?.getMarkdown()).toBe('beta');
  });

  it('exposes live markdown through ref after editor content changes', async () => {
    const ref = createRef<CherryMarkdownEditorHandle>();
    render(<CherryMarkdownEditor ref={ref} value="initial" />);

    await act(async () => {
      await Promise.resolve();
    });

    instances[0].value = 'edited in cherry';
    expect(ref.current?.getMarkdown()).toBe('edited in cherry');
  });

  it('keeps upload callbacks wired to the existing admin image API path', async () => {
    render(<CherryMarkdownEditor value="image" />);

    await act(async () => {
      await Promise.resolve();
    });

    const file = new File(['content'], 'demo.png', { type: 'image/png' });
    const fileUpload = instances[0].options.fileUpload as (file: File, callback: (url: string, params?: Record<string, unknown>) => void) => void;
    const callback = vi.fn();

    await act(async () => {
      fileUpload(file, callback);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(uploadResults[0]?.url).toBe('/uploads/demo.png');
    expect(callback).toHaveBeenCalledWith('/uploads/demo.png', { name: 'demo' });
  });
});
