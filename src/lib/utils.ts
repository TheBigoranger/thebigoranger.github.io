import katex from 'katex'
import { profile } from '../settings'
import { template } from '../settings'

export function highlightAuthor(authors: string): string {
	const name = profile.fullName?.trim()
	if (!name || !authors.includes(name)) {
		return authors
	}
	return authors.replace(
		name,
		`<span class='font-medium underline'>${name}</span>`
	)
}

export function trimExcerpt(excerpt: string): string {
	const excerptLength = template.excerptLength
	return excerpt.length > excerptLength ? `${excerpt.substring(0, excerptLength)}...` : excerpt
}

/** Turns each known name in a plain text into a link. */
export function linkText(text: string, links: { text: string; url: string }[]): string {
	return links.reduce(
		(html, link) =>
			html.replaceAll(
				link.text,
				`<a href="${link.url}" target="_blank" rel="noopener noreferrer">${link.text}</a>`
			),
		text.trim()
	)
}

/** Renders the $...$ parts of a plain text with KaTeX. */
export function inlineMath(text: string): string {
	return text.replace(/\$([^$]+)\$/g, (_, source: string) => katex.renderToString(source))
}
