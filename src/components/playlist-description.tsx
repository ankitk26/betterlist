import DOMPurify from "dompurify";
import parse, { attributesToProps, domToReact } from "html-react-parser";
import type { DOMNode } from "html-react-parser";

type CustomDOMNode = DOMNode & {
	name?: string;
	attribs?: Record<string, string>;
	children?: DOMNode[];
};

const isAnchorNode = (node: DOMNode): node is CustomDOMNode =>
	typeof node === "object" && "name" in node && node.name === "a";

export default function PlaylistDescription({
	description,
}: {
	description: string;
}) {
	return (
		<p className="mt-3 text-sm font-medium text-muted-foreground">
			{parse(
				DOMPurify.sanitize(description, {
					ALLOWED_TAGS: ["a", "b", "br"],
					ALLOWED_ATTR: ["href"],
				}),
				{
					replace: (domNode: DOMNode) => {
						if (isAnchorNode(domNode)) {
							const props = domNode.attribs
								? attributesToProps(domNode.attribs)
								: {};

							return (
								<a
									{...props}
									className="text-sky-500 hover:underline"
									rel="noopener noreferrer"
									target="_blank"
								>
									{domNode.children ? domToReact(domNode.children) : null}
								</a>
							);
						}
						return domNode;
					},
				},
			)}
		</p>
	);
}
