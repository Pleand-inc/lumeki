use std::collections::HashMap;
use std::num::TryFromIntError;

#[derive(Default)]
pub struct Texts {
    pub places: Vec<u32>,
    written: String,
    units: u32,
    known: HashMap<String, u32>,
}

fn units_of(text: &str) -> usize {
    if text.is_ascii() {
        text.len()
    } else {
        text.encode_utf16().count()
    }
}

impl Texts {
    pub fn add(&mut self, text: &str) -> Result<u32, TryFromIntError> {
        let id = u32::try_from(self.places.len() / 2)?;
        let units = u32::try_from(units_of(text))?;
        self.places.extend([self.units, units]);
        self.written.push_str(text);
        self.units += units;
        Ok(id)
    }

    pub fn add_once(&mut self, text: &str) -> Result<u32, TryFromIntError> {
        if let Some(id) = self.known.get(text) {
            return Ok(*id);
        }
        let id = self.add(text)?;
        self.known.insert(text.to_owned(), id);
        Ok(id)
    }

    pub fn count_of_bytes(&self) -> Result<u32, TryFromIntError> {
        u32::try_from(self.written.len())
    }

    pub fn four_bytes_in_a_number(&self) -> impl Iterator<Item = u32> + '_ {
        self.written.as_bytes().chunks(4).map(|bytes| {
            bytes
                .iter()
                .rev()
                .fold(0, |number, byte| (number << 8) | u32::from(*byte))
        })
    }
}

#[cfg(test)]
mod tests {
    use super::Texts;

    #[test]
    fn a_place_counts_the_units_of_utf_16() {
        let mut texts = Texts::default();
        for text in ["ab", "가", "😀", "c"] {
            texts.add(text).unwrap();
        }
        assert_eq!(texts.places, [0, 2, 2, 1, 3, 2, 5, 1]);
    }

    #[test]
    fn a_text_that_is_added_once_keeps_its_first_place() {
        let mut texts = Texts::default();
        assert_eq!(texts.add_once("li").unwrap(), 0);
        assert_eq!(texts.add("li").unwrap(), 1);
        assert_eq!(texts.add_once("ul").unwrap(), 2);
        assert_eq!(texts.add_once("li").unwrap(), 0);
        assert_eq!(texts.count_of_bytes().unwrap(), 6);
    }

    #[test]
    fn the_first_byte_is_the_lowest_of_its_number() {
        let mut texts = Texts::default();
        texts.add("abcde").unwrap();
        let numbers: Vec<u32> = texts.four_bytes_in_a_number().collect();
        assert_eq!(numbers, [0x6463_6261, 0x65]);
    }
}
