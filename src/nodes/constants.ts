export class ConstantsOfANode {
  get ELEMENT_NODE() {
    return 1 as const;
  }

  get ATTRIBUTE_NODE() {
    return 2 as const;
  }

  get TEXT_NODE() {
    return 3 as const;
  }

  get CDATA_SECTION_NODE() {
    return 4 as const;
  }

  get ENTITY_REFERENCE_NODE() {
    return 5 as const;
  }

  get ENTITY_NODE() {
    return 6 as const;
  }

  get PROCESSING_INSTRUCTION_NODE() {
    return 7 as const;
  }

  get COMMENT_NODE() {
    return 8 as const;
  }

  get DOCUMENT_NODE() {
    return 9 as const;
  }

  get DOCUMENT_TYPE_NODE() {
    return 10 as const;
  }

  get DOCUMENT_FRAGMENT_NODE() {
    return 11 as const;
  }

  get NOTATION_NODE() {
    return 12 as const;
  }

  get DOCUMENT_POSITION_DISCONNECTED() {
    return 0x01 as const;
  }

  get DOCUMENT_POSITION_PRECEDING() {
    return 0x02 as const;
  }

  get DOCUMENT_POSITION_FOLLOWING() {
    return 0x04 as const;
  }

  get DOCUMENT_POSITION_CONTAINS() {
    return 0x08 as const;
  }

  get DOCUMENT_POSITION_CONTAINED_BY() {
    return 0x10 as const;
  }

  get DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC() {
    return 0x20 as const;
  }
}
