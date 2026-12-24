mod page;
mod texts;

use html5ever::driver::ParseOpts;
use html5ever::parse_document;
use html5ever::tendril::TendrilSink;
use html5ever::tree_builder::TreeBuilderOpts;
use scraper::{Html, HtmlTreeSink};
use wasm_bindgen::JsError;
use wasm_bindgen::prelude::wasm_bindgen;

fn document_of(html: &str) -> Html {
    let options = ParseOpts {
        tree_builder: TreeBuilderOpts {
            scripting_enabled: false,
            ..TreeBuilderOpts::default()
        },
        ..ParseOpts::default()
    };
    parse_document(HtmlTreeSink::new(Html::new_document()), options).one(html)
}

#[wasm_bindgen]
pub fn parse(html: &str) -> Result<Vec<u32>, JsError> {
    Ok(page::numbers_of(&document_of(html))?)
}
