use html5ever::tree_builder::QuirksMode;
use html5ever::{LocalName, Namespace, QualName, ns};

pub struct Place {
    pub context: QualName,
    pub quirks_mode: QuirksMode,
    pub has_a_form: bool,
}

fn namespace_of(kind: &str) -> Option<Namespace> {
    match kind {
        "html" => Some(ns!(html)),
        "svg" => Some(ns!(svg)),
        "mathml" => Some(ns!(mathml)),
        _ => None,
    }
}

fn quirks_mode_of(word: &str) -> Option<QuirksMode> {
    match word {
        "quirks" => Some(QuirksMode::Quirks),
        "no-quirks" => Some(QuirksMode::NoQuirks),
        _ => None,
    }
}

fn has_a_form(word: &str) -> Option<bool> {
    match word {
        "form" => Some(true),
        "no-form" => Some(false),
        _ => None,
    }
}

pub fn place_in(words: &str) -> Option<Place> {
    let mut words = words.split(' ');
    let place = Place {
        context: QualName::new(
            None,
            namespace_of(words.next()?)?,
            LocalName::from(words.next()?),
        ),
        quirks_mode: quirks_mode_of(words.next()?)?,
        has_a_form: has_a_form(words.next()?)?,
    };
    words.next().is_none().then_some(place)
}

#[cfg(test)]
mod tests {
    use html5ever::ns;
    use html5ever::tree_builder::QuirksMode;

    use super::place_in;

    #[test]
    fn a_place_is_read_from_four_words() {
        let place = place_in("svg foreignObject quirks form").unwrap();
        assert_eq!(place.context.ns, ns!(svg));
        assert_eq!(&*place.context.local, "foreignObject");
        assert_eq!(place.quirks_mode, QuirksMode::Quirks);
        assert!(place.has_a_form);

        let other = place_in("mathml mi no-quirks no-form").unwrap();
        assert_eq!(other.context.ns, ns!(mathml));
        assert_eq!(other.quirks_mode, QuirksMode::NoQuirks);
        assert!(!other.has_a_form);
    }

    #[test]
    fn a_name_with_a_space_that_is_not_of_ascii_is_one_word() {
        let place = place_in("html a\u{a0}b no-quirks no-form").unwrap();
        assert_eq!(place.context.ns, ns!(html));
        assert_eq!(&*place.context.local, "a\u{a0}b");
    }

    #[test]
    fn words_that_are_no_place_give_none() {
        for words in [
            "html div no-quirks",
            "html div no-quirks no-form form",
            "text div no-quirks no-form",
            "html div limited no-form",
            "html div no-quirks forms",
        ] {
            assert!(place_in(words).is_none(), "{words}");
        }
    }
}
