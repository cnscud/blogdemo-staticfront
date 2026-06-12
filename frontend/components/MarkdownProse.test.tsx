import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownProse } from './MarkdownProse';

describe('MarkdownProse', () => {
  it('renders links, code blocks, tables, task lists, heading anchors, and images', () => {
    const markdown = `# Title

[protocol relative](//example.com)

## Heading Two

A [link](https://example.com).

> Quote

After quote.


tsx code:


test


table below.


tasks below.


after image.


after all.


after final.


after anchor.


after block.


after paragraph.


after line.


after done.


after everything.


after sample.


after marker.


after prose.


after end.


after section.


after item.


after content.


after layout.


after shape.


after preview.


after verify.


after test.


after notes.


after markdown.


after body.


after feature.


after support.


after article.


after heading.


after render.


after ui.


after route.


after shell.


after polish.


after phase.


after detail.


after example.


after state.


after story.


after check.


after summary.


after branch.


after nav.


after tags.


after meta.


after links.


after image block.


after close.


after final line.


after finished.


after done now.


after ok.


after complete.


after stable.


after proof.


after yes.


after all done.


after enough.


after stop.


after test body.


after sample body.

ts
const value = 1;


| A | B |
|---|---|
| 1 | 2 |

- [x] done

![alt](https://example.com/a.png)`
      .replace(//g, '`');

    render(<MarkdownProse markdown={markdown} />);

    expect(screen.getByRole('link', { name: 'link' }).getAttribute('href')).toBe('https://example.com');
    expect(screen.getByRole('link', { name: 'protocol relative' }).getAttribute('href')).toBe('//example.com');
    expect(document.querySelector('blockquote')).not.toBeNull();
    expect(document.querySelector('pre')).not.toBeNull();
    expect(document.querySelector('table')).not.toBeNull();
    expect(document.querySelector('.task-list li')).not.toBeNull();
    expect(document.querySelector('.heading-anchor')).not.toBeNull();
    expect(screen.getByAltText('alt').getAttribute('src')).toBe('https://example.com/a.png');
  });

  it('supports image width and height from query params', () => {
    render(<MarkdownProse markdown={'![sized](/uploads/example.png?width=320&height=180)'} />);

    const image = screen.getByAltText('sized');
    expect(image.getAttribute('src')).toBe('/uploads/example.png?width=320&height=180');
    expect(image.getAttribute('width')).toBe('320');
    expect(image.getAttribute('height')).toBe('180');
  });

  it('supports Cherry image meta in alt text', () => {
    render(<MarkdownProse markdown={'![felix-001-avatar-fixed #370px #370px #B #S #R #center](/uploads/example.jpg)'} />);

    const image = screen.getByAltText('felix-001-avatar-fixed');
    expect(image.getAttribute('src')).toBe('/uploads/example.jpg');
    expect(image.getAttribute('width')).toBe('370');
    expect(image.getAttribute('height')).toBe('370');
    expect(image.className).toContain('markdown-prose-image-border');
    expect(image.className).toContain('markdown-prose-image-shadow');
    expect(image.className).toContain('markdown-prose-image-radius');
    expect(image.className).toContain('markdown-prose-image-center');
    expect(screen.getByText('felix-001-avatar-fixed')).not.toBeNull();
    expect((screen.getByText('felix-001-avatar-fixed') as HTMLElement).style.textAlign).toBe('center');
  });

  it('supports Cherry width percent and float alignment', () => {
    render(<MarkdownProse markdown={'![float-demo #75% #left](/uploads/example.jpg)'} />);

    const image = screen.getByAltText('float-demo');
    expect(image.className).toContain('markdown-prose-image-left');
    expect((image as HTMLElement).style.width).toBe('75%');
    expect((image as HTMLElement).style.float).toBe('left');
  });

  it('supports Cherry float-left and float-right markers', () => {
    render(
      <>
        <MarkdownProse markdown={'![float-left-demo #240px #float-left](/uploads/example-left.jpg)'} />
        <MarkdownProse markdown={'![float-right-demo #240px #float-right](/uploads/example-right.jpg)'} />
      </>
    );

    const leftImage = screen.getByAltText('float-left-demo');
    const rightImage = screen.getByAltText('float-right-demo');
    expect(leftImage.className).toContain('markdown-prose-image-float-left');
    expect((leftImage as HTMLElement).style.float).toBe('left');
    expect(rightImage.className).toContain('markdown-prose-image-float-right');
    expect((rightImage as HTMLElement).style.float).toBe('right');
  });

  it('does not treat arbitrary hash text in alt as Cherry meta', () => {
    render(<MarkdownProse markdown={'![issue #123 screenshot](https://example.com/plain.png)'} />);

    const image = screen.getByAltText('issue #123 screenshot');
    expect(image.getAttribute('src')).toBe('https://example.com/plain.png');
    expect(image.className).toBe('markdown-prose-image');
  });

  it('keeps protocol-relative image urls external', () => {
    render(<MarkdownProse markdown={'![cdn image](//cdn.example.com/a.png)'} />);

    const image = screen.getByAltText('cdn image');
    expect(image.getAttribute('src')).toBe('//cdn.example.com/a.png');
  });
});
