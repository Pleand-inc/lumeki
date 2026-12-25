use std::num::TryFromIntError;

use ego_tree::iter::Edge;
use ego_tree::{NodeId, NodeRef};
use html5ever::tree_builder::QuirksMode;
use html5ever::{QualName, ns};
use scraper::node::Element;
use scraper::{Html, Node};

use crate::texts::Texts;

const NOTHING: u32 = 0;
const DOCUMENT: u32 = 1;
const DOCTYPE: u32 = 2;
const FRAGMENT: u32 = 3;
const TEXT: u32 = 4;
const COMMENT: u32 = 5;
const ELEMENT_OF_HTML: u32 = 6;
const ELEMENT_OF_SVG: u32 = 7;
const ELEMENT_OF_MATHML: u32 = 8;

const FIRST: u32 = 1;

#[derive(Default)]
struct Row {
    kind: u32,
    name: u32,
    parent: u32,
    previous: u32,
    next: u32,
    end: u32,
    content: u32,
    count: u32,
}

#[derive(Default)]
struct Page {
    rows: Vec<Row>,
    attributes: Vec<u32>,
    texts: Texts,
}

struct Open {
    id: u32,
    last: u32,
}

struct Root {
    node: NodeId,
    template: u32,
}

fn kind_of(element: &Element) -> u32 {
    if element.name.ns == ns!(svg) {
        ELEMENT_OF_SVG
    } else if element.name.ns == ns!(mathml) {
        ELEMENT_OF_MATHML
    } else {
        ELEMENT_OF_HTML
    }
}

impl Page {
    fn add_name(&mut self, name: &QualName) -> Result<u32, TryFromIntError> {
        match &name.prefix {
            Some(prefix) if !prefix.is_empty() => {
                self.texts.add_once(&format!("{prefix}:{}", name.local))
            }
            Some(_) | None => self.texts.add_once(&name.local),
        }
    }

    fn row_of_element(&mut self, element: &Element) -> Result<Row, TryFromIntError> {
        let name = self.texts.add_once(element.name())?;
        let content = u32::try_from(self.attributes.len())?;
        for (name, value) in &element.attrs {
            let pair = [self.add_name(name)?, self.texts.add_once(value)?];
            self.attributes.extend(pair);
        }
        Ok(Row {
            kind: kind_of(element),
            name,
            content,
            count: u32::try_from(element.attrs.len())?,
            ..Row::default()
        })
    }

    fn row_of_text(&mut self, kind: u32, text: &str) -> Result<Row, TryFromIntError> {
        Ok(Row {
            kind,
            content: self.texts.add(text)?,
            ..Row::default()
        })
    }

    fn row_of(&mut self, node: &Node) -> Result<Row, TryFromIntError> {
        match node {
            Node::Document => Ok(Row {
                kind: DOCUMENT,
                ..Row::default()
            }),
            Node::Fragment => Ok(Row {
                kind: FRAGMENT,
                ..Row::default()
            }),
            Node::Doctype(doctype) => Ok(Row {
                kind: DOCTYPE,
                name: self.texts.add_once(&doctype.name)?,
                content: self.texts.add_once(&doctype.public_id)?,
                count: self.texts.add_once(&doctype.system_id)?,
                ..Row::default()
            }),
            Node::Text(text) => self.row_of_text(TEXT, text),
            Node::Comment(comment) => self.row_of_text(COMMENT, comment),
            Node::ProcessingInstruction(instruction) => self.row_of_text(COMMENT, instruction),
            Node::Element(element) => self.row_of_element(element),
        }
    }

    fn change(&mut self, id: u32, change: impl FnOnce(&mut Row)) -> Result<(), TryFromIntError> {
        if let Some(row) = self.rows.get_mut(usize::try_from(id)?) {
            change(row);
        }
        Ok(())
    }

    fn next_id(&self) -> Result<u32, TryFromIntError> {
        u32::try_from(self.rows.len())
    }

    fn open(&mut self, node: &Node, above: Option<&mut Open>) -> Result<Open, TryFromIntError> {
        let id = self.next_id()?;
        let mut row = self.row_of(node)?;
        if let Some(parent) = above {
            row.parent = parent.id;
            row.previous = parent.last;
            if parent.last != 0 {
                self.change(parent.last, |before| before.next = id)?;
            }
            parent.last = id;
        }
        self.rows.push(row);
        Ok(Open { id, last: 0 })
    }

    fn add_tree(&mut self, root: NodeRef<Node>) -> Result<Vec<Root>, TryFromIntError> {
        let mut contents_of_templates = Vec::new();
        let mut open: Vec<Open> = Vec::new();
        let mut depth_in_a_template = 0_u32;
        for edge in root.traverse() {
            match edge {
                Edge::Open(_) if depth_in_a_template > 0 => depth_in_a_template += 1,
                Edge::Close(_) if depth_in_a_template > 0 => depth_in_a_template -= 1,
                Edge::Open(node) => match (node.value(), open.last_mut()) {
                    (Node::Fragment, Some(template)) => {
                        depth_in_a_template = 1;
                        contents_of_templates.push(Root {
                            node: node.id(),
                            template: template.id,
                        });
                    }
                    (value, above) => {
                        let opened = self.open(value, above)?;
                        open.push(opened);
                    }
                },
                Edge::Close(_) => {
                    let end = self.next_id()?;
                    if let Some(closed) = open.pop() {
                        self.change(closed.id, |row| row.end = end)?;
                    }
                }
            }
        }
        Ok(contents_of_templates)
    }

    fn add_trees(&mut self, html: &Html, first: NodeId) -> Result<(), TryFromIntError> {
        let mut roots = vec![Root {
            node: first,
            template: 0,
        }];
        while let Some(root) = roots.pop() {
            let Some(node) = html.tree.get(root.node) else {
                continue;
            };
            let id = self.next_id()?;
            roots.extend(self.add_tree(node)?);
            self.change(id, |row| row.content = root.template)?;
        }
        Ok(())
    }

    fn numbers(&self, quirks: u32) -> Result<Vec<u32>, TryFromIntError> {
        let mut numbers = vec![
            u32::try_from(self.rows.len())?,
            u32::try_from(self.attributes.len())?,
            u32::try_from(self.texts.places.len())?,
            self.texts.count_of_bytes()?,
            quirks,
        ];
        for row in &self.rows {
            numbers.extend([
                row.kind,
                row.name,
                row.parent,
                row.previous,
                row.next,
                row.end,
                row.content,
                row.count,
            ]);
        }
        numbers.extend(&self.attributes);
        numbers.extend(&self.texts.places);
        numbers.extend(self.texts.four_bytes_in_a_number());
        Ok(numbers)
    }
}

fn page_from(html: &Html, first: NodeId) -> Result<Page, TryFromIntError> {
    let mut page = Page::default();
    page.rows.push(Row {
        kind: NOTHING,
        ..Row::default()
    });
    page.add_trees(html, first)?;
    Ok(page)
}

pub fn numbers_of(html: &Html) -> Result<Vec<u32>, TryFromIntError> {
    page_from(html, html.tree.root().id())?
        .numbers(u32::from(html.quirks_mode == QuirksMode::Quirks))
}

pub fn numbers_of_a_fragment(html: &Html) -> Result<Vec<u32>, TryFromIntError> {
    let mut page = page_from(html, html.root_element().id())?;
    page.change(FIRST, |root| root.kind = FRAGMENT)?;
    page.numbers(0)
}
