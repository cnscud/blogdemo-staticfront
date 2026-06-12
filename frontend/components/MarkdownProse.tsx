import React from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';

type MarkdownProseProps = {
  markdown: string;
};

type CherryImageMeta = {
  alt: string;
  width?: number;
  height?: number;
  widthStyle?: string;
  heightStyle?: string;
  className?: string;
};

const CHERRY_META_TOKEN = /^#(?:\d+(?:px)?|\d+(?:\.\d+)?%|center|left|right|float-left|float-right|B|S|R)$/i;

function safeHref(href?: string | null) {
  if (!href) {
    return '#';
  }
  const value = href.trim();
  if (/^javascript:/i.test(value)) {
    return '#';
  }
  return value;
}

function parseImageDimension(value?: string | null) {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d+)(?:px)?$/i);
  if (!match) {
    return undefined;
  }
  const parsed = Number.parseInt(match[1], 10);
  return parsed > 0 ? parsed : undefined;
}

function parseImageSizeToken(token?: string) {
  if (!token) {
    return undefined;
  }
  const value = token.replace(/^#/, '').trim();
  if (/^\d+(?:px)?$/i.test(value)) {
    return `${Number.parseInt(value, 10)}px`;
  }
  if (/^\d+(?:\.\d+)?%$/.test(value)) {
    return value;
  }
  return undefined;
}

function parseCherryImageMeta(alt?: string | null): CherryImageMeta {
  if (!alt) {
    return { alt: '' };
  }

  const tokens = alt.trim().split(/\s+/).filter(Boolean);
  const metaStart = tokens.findIndex((token) => token.startsWith('#'));
  if (metaStart < 0) {
    return { alt };
  }

  const metaTokens = tokens.slice(metaStart);
  if (metaTokens.some((token) => !CHERRY_META_TOKEN.test(token))) {
    return { alt };
  }

  const plainAlt = tokens.slice(0, metaStart).join(' ');
  const sizeTokens = metaTokens.filter((token) => /^#(?:\d+(?:px)?|\d+(?:\.\d+)?%)$/i.test(token));
  const widthToken = sizeTokens[0];
  const heightToken = sizeTokens[1];
  const width = parseImageDimension(widthToken?.slice(1));
  const height = parseImageDimension(heightToken?.slice(1));
  const widthStyle = parseImageSizeToken(widthToken);
  const heightStyle = parseImageSizeToken(heightToken);
  const classes = [
    metaTokens.includes('#center') ? 'markdown-prose-image-center' : '',
    metaTokens.includes('#left') ? 'markdown-prose-image-left' : '',
    metaTokens.includes('#right') ? 'markdown-prose-image-right' : '',
    metaTokens.includes('#float-left') ? 'markdown-prose-image-float-left' : '',
    metaTokens.includes('#float-right') ? 'markdown-prose-image-float-right' : '',
    metaTokens.includes('#B') ? 'markdown-prose-image-border' : '',
    metaTokens.includes('#S') ? 'markdown-prose-image-shadow' : '',
    metaTokens.includes('#R') ? 'markdown-prose-image-radius' : '',
  ].filter(Boolean);

  return {
    alt: plainAlt || alt,
    width,
    height,
    widthStyle,
    heightStyle,
    className: classes.length > 0 ? classes.join(' ') : undefined,
  };
}

function imageProps(src?: string | null, alt?: string | null) {
  const cherryMeta = parseCherryImageMeta(alt);
  if (!src) {
    return { src: '', ...cherryMeta };
  }

  try {
    const isSiteRelative = src.startsWith('/') && !src.startsWith('//');
    const url = isSiteRelative
      ? new URL(src, 'https://blog.cnscud.com')
      : new URL(src);
    const width = cherryMeta.width ?? parseImageDimension(url.searchParams.get('width'));
    const height = cherryMeta.height ?? parseImageDimension(url.searchParams.get('height'));
    const widthStyle = cherryMeta.widthStyle ?? parseImageSizeToken(url.searchParams.get('width') ?? undefined);
    const heightStyle = cherryMeta.heightStyle ?? parseImageSizeToken(url.searchParams.get('height') ?? undefined);
    const cleanSrc = `${url.pathname}${url.search}${url.hash}`;

    return {
      src: isSiteRelative ? cleanSrc : url.toString(),
      alt: cherryMeta.alt,
      width,
      height,
      widthStyle,
      heightStyle,
      className: cherryMeta.className,
    };
  } catch {
    return { src, ...cherryMeta };
  }
}

function proseImageClassName(className?: string) {
  return className ? `markdown-prose-image ${className}` : 'markdown-prose-image';
}

function proseImageWrapperStyle(className?: string): React.CSSProperties {
  return {
    display: 'block',
    textAlign: className?.includes('markdown-prose-image-center') ? 'center' : undefined,
  };
}

function proseImageCaptionStyle(className?: string): React.CSSProperties {
  return {
    display: 'block',
    marginTop: '10px',
    fontSize: '14px',
    color: '#64748b',
    textAlign: className?.includes('markdown-prose-image-center') ? 'center' : undefined,
  };
}

function proseImageElementStyle(width?: number, height?: number, className?: string, widthStyle?: string, heightStyle?: string): React.CSSProperties {
  const isCentered = className?.includes('markdown-prose-image-center');
  const isLeft = className?.includes('markdown-prose-image-left');
  const isRight = className?.includes('markdown-prose-image-right');
  const isFloatLeft = className?.includes('markdown-prose-image-float-left');
  const isFloatRight = className?.includes('markdown-prose-image-float-right');

  return {
    display: isCentered ? 'block' : undefined,
    float: isFloatLeft ? 'left' : isFloatRight ? 'right' : isLeft ? 'left' : isRight ? 'right' : undefined,
    marginLeft: isCentered ? 'auto' : undefined,
    marginRight: isCentered ? 'auto' : undefined,
    width: widthStyle ?? (width ? `${width}px` : undefined),
    height: heightStyle ?? (height ? `${height}px` : undefined),
    border: className?.includes('markdown-prose-image-border') ? '1px solid #dbe3f0' : undefined,
    boxShadow: className?.includes('markdown-prose-image-shadow') ? '0 16px 40px rgba(15, 23, 42, 0.16)' : undefined,
    borderRadius: className?.includes('markdown-prose-image-radius') ? '18px' : undefined,
  };
}

function hasCherryImageMeta(alt?: string | null) {
  return Boolean(alt && /\s#/.test(alt) && parseCherryImageMeta(alt).alt !== alt);
}

function renderMarkdownImage(src?: string | null, alt?: string | null) {
  const props = imageProps(src, alt);
  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={props.src}
      alt={props.alt}
      width={props.width}
      height={props.height}
      className={proseImageClassName(props.className)}
      style={proseImageElementStyle(props.width, props.height, props.className, props.widthStyle, props.heightStyle)}
    />
  );

  if (!hasCherryImageMeta(alt)) {
    return image;
  }

  return (
    <span style={proseImageWrapperStyle(props.className)}>
      {image}
      {props.alt ? <span style={proseImageCaptionStyle(props.className)}>{props.alt}</span> : null}
    </span>
  );
}

export function MarkdownProse({ markdown }: MarkdownProseProps) {
  return (
    <div className="markdown-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        skipHtml
        components={{
          a: ({ href, children }) => {
            const safe = safeHref(href);
            const isExternal = /^(https?:)?\/\//i.test(safe);
            if (safe.startsWith('/') && !safe.startsWith('//')) {
              return <Link href={safe}>{children}</Link>;
            }
            return (
              <a href={safe} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noopener noreferrer' : undefined}>
                {children}
              </a>
            );
          },
          h2: ({ node: _node, ...props }) => (
            <h2 {...props}>
              <a className="heading-anchor" href={`#${props.id}`}>#</a>
              {props.children}
            </h2>
          ),
          h3: ({ node: _node, ...props }) => (
            <h3 {...props}>
              <a className="heading-anchor" href={`#${props.id}`}>#</a>
              {props.children}
            </h3>
          ),
          img: ({ src, alt }) => renderMarkdownImage(typeof src === 'string' ? src : undefined, alt),
          ul: ({ className, ...props }) => <ul className={className?.includes('contains-task-list') ? 'task-list' : undefined} {...props} />,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
