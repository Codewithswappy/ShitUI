import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Preview } from '@/app/mdx/preview';
import { PreviewCode } from '@/app/mdx/preview-code';

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Preview,
    PreviewCode,
    ...components,
  };
}
