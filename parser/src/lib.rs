mod page;
mod place;
mod texts;

use html5ever::driver::{ParseOpts, parse_fragment_for_element};
use html5ever::tendril::TendrilSink;
use html5ever::tree_builder::{QuirksMode, TreeBuilderOpts, create_element};
use html5ever::{QualName, local_name, ns, parse_document};
use scraper::{Html, HtmlTreeSink};
use wasm_bindgen::JsError;
use wasm_bindgen::prelude::wasm_bindgen;

use crate::place::{Place, place_in};

fn options_in(quirks_mode: QuirksMode) -> ParseOpts {
    ParseOpts {
        tree_builder: TreeBuilderOpts {
            scripting_enabled: false,
            quirks_mode,
            ..TreeBuilderOpts::default()
        },
        ..ParseOpts::default()
    }
}

fn document_of(html: &str) -> Html {
    let sink = HtmlTreeSink::new(Html::new_document());
    parse_document(sink, options_in(QuirksMode::NoQuirks)).one(html)
}

fn fragment_of(html: &str, place: Place) -> Html {
    let sink = HtmlTreeSink::new(Html::new_fragment());
    let context = create_element(&sink, place.context, Vec::new());
    let form = place.has_a_form.then(|| {
        let name = QualName::new(None, ns!(html), local_name!("form"));
        create_element(&sink, name, Vec::new())
    });
    let options = options_in(place.quirks_mode);
    parse_fragment_for_element(sink, options, context, false, form).one(html)
}

#[wasm_bindgen]
pub fn parse(html: &str) -> Result<Vec<u32>, JsError> {
    Ok(page::numbers_of(&document_of(html))?)
}

#[wasm_bindgen]
pub fn parse_inside(place: &str, html: &str) -> Result<Vec<u32>, JsError> {
    let place = place_in(place).ok_or_else(|| JsError::new("no place was given"))?;
    Ok(page::numbers_of_a_fragment(&fragment_of(html, place))?)
}
