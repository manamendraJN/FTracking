import { decodeHTML, decodeHTMLAttribute } from "entities";
import { Fragment, createElement } from "react";
import { DOCUMENT_NODE, ELEMENT_NODE, TEXT_NODE, parse } from "ultrahtml";
// node_modules/@astrojs/react-renderer/dist/vnode-children.js
var RAW_TEXT_ELEMENTS = /* @__PURE__ */ new Set(["script", "style"]);
var ids = 0;
function convert(children) {
	let doc = parse(children.toString().trim());
	let id = ids++;
	let key = 0;
	function createReactElementFromNode(node) {
		const childVnodes = Array.isArray(node.children) && node.children.length ? node.children.map((child) => createReactElementFromNode(child)).filter(Boolean) : void 0;
		if (node.type === DOCUMENT_NODE) return createElement(Fragment, {}, childVnodes);
		else if (node.type === ELEMENT_NODE) {
			const attributes = {};
			for (const [name, value] of Object.entries(node.attributes)) attributes[name] = decodeHTMLAttribute(value);
			const { class: className, ...props } = attributes;
			return createElement(node.name, {
				...props,
				className,
				key: `${id}-${key++}`
			}, childVnodes);
		} else if (node.type === TEXT_NODE) {
			if (!node.value.trim()) return void 0;
			return RAW_TEXT_ELEMENTS.has(node.parent?.name?.toLowerCase()) ? node.value : decodeHTML(node.value);
		}
	}
	return createReactElementFromNode(doc).props.children;
}
export { convert as default };
