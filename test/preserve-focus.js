describe("Preserves focus algorithmically where possible", function () {
  setup();

  function assertFocusPreservation(
    before,
    after,
    focusId,
    selection,
    focusedElementMoves = false,
  ) {
    getWorkArea().innerHTML = before;
    setFocusAndSelection(focusId, selection);
    Idiomorph.morph(getWorkArea(), after, {
      morphStyle: "innerHTML",
      restoreFocus: false,
    });
    getWorkArea().innerHTML.should.equal(after);
    if (focusedElementMoves && !hasMoveBefore()) {
      assertNoFocus(); // without moveBefore, reparenting blurs the element
    } else {
      assertFocusAndSelection(focusId, selection);
    }
  }

  it("preserves focus state when elements are swapped", function () {
    assertFocusPreservation(
      `
      <div>
        <input type="text" id="focused" value="abc">
        <input type="text" id="other">
      </div>`,
      `
      <div>
        <input type="text" id="other">
        <input type="text" id="focused" value="abc">
      </div>`,
      "focused",
      "b",
    );
  });

  it("preserves focus state when elements are swapped the other way", function () {
    assertFocusPreservation(
      `
      <div>
        <input type="text" id="other">
        <input type="text" id="focused" value="abc">
      </div>`,
      `
      <div>
        <input type="text" id="focused" value="abc">
        <input type="text" id="other">
      </div>`,
      "focused",
      "b",
    );
  });

  it("preserves focus state when previous element is replaced", function () {
    assertFocusPreservation(
      `
      <div>
        <a></a>
        <input type="text" id="focused" value="abc">
      </div>`,
      `
      <div>
        <b></b>
        <input type="text" id="focused" value="abc">
      </div>`,
      "focused",
      "b",
    );
  });

  it("preserves focus state when elements are moved to different levels of the DOM", function () {
    assertFocusPreservation(
      `
      <div>
        <input type="text" id="other">
        <div>
          <input type="text" id="focused" value="abc">
        </div>
      </div>`,
      `
      <div>
        <input type="text" id="other">
        <input type="text" id="focused" value="abc">
      </div>`,
      "focused",
      "b",
      true, // the focused element itself is moved
    );
  });

  it("preserves focus state when focused element is moved between anonymous containers", function () {
    assertFocusPreservation(
      `
      <div>
        <input type="text" id="other">
      </div>
      <div>
        <input type="text" id="focused" value="abc">
      </div>`,
      `
      <div>
        <input type="text" id="other">
        <input type="text" id="focused" value="abc">
      </div>`,
      "focused",
      "b",
      true, // the focused element itself is moved
    );
  });

  it("preserves focus state when elements are moved between IDed containers", function () {
    assertFocusPreservation(
      `
      <div>
        <div id="left">
          <input type="text" id="focused" value="abc">
        </div>
        <div id="right">
          <input type="text" id="other">
        </div>
      </div>`,
      `
      <div>
        <div id="left">
          <input type="text" id="other">
        </div>
        <div id="right">
          <input type="text" id="focused" value="abc">
        </div>
      </div>`,
      "focused",
      "b",
      true, // the focused element itself is moved
    );
  });

  it("preserves focus state when focus parent is moved down", function () {
    assertFocusPreservation(
      `
      <div>
        <div id="with-focus">
          <input type="text" id="focused" value="abc">
        </div>
        <div id="with-other">
          <input type="text" id="other">
        </div>
      </div>`,
      `
      <div>
        <div id="with-other">
          <input type="text" id="other">
        </div>
        <div id="with-focus">
          <input type="text" id="focused" value="abc">
        </div>
      </div>`,
      "focused",
      "b",
    );
  });

  it("preserves focus state when focus parent is moved up", function () {
    assertFocusPreservation(
      `
      <div>
        <div id="with-other">
          <input type="text" id="other">
        </div>
        <div id="with-focus">
          <input type="text" id="focused" value="abc">
        </div>
      </div>`,
      `
      <div>
        <div id="with-focus">
          <input type="text" id="focused" value="abc">
        </div>
        <div id="with-other">
          <input type="text" id="other">
        </div>
      </div>`,
      "focused",
      "b",
    );
  });

  it("preserves focus state when matching anonymous element is inserted", function () {
    assertFocusPreservation(
      `
      <div>
        <div>
          <input type="text" id="focused" value="abc">
        </div>
      </div>`,
      `
      <div>
        <div></div>
        <div>
          <input type="text" id="focused" value="abc">
        </div>
      </div>`,
      "focused",
      "b",
    );
  });

  it("does not morph a focused anonymous element into a persistent sibling", function () {
    getWorkArea().innerHTML = `<input type="text"><input type="text" id="other">`;
    const other = document.getElementById("other");
    getWorkArea().querySelector("input").focus();

    const after = `<input type="text" id="other">`;
    Idiomorph.morph(getWorkArea(), after, { morphStyle: "innerHTML" });

    getWorkArea().innerHTML.should.equal(after);
    (document.getElementById("other") === other).should.equal(true);
  });

  it("does not drop a persistent sibling of a focused anonymous element when ignoreActive is true", function () {
    getWorkArea().innerHTML = `<input type="text"><input type="text" id="other">`;
    getWorkArea().querySelector("input").focus();

    const after = `<input type="text" id="other">`;
    Idiomorph.morph(getWorkArea(), after, {
      morphStyle: "innerHTML",
      ignoreActive: true,
    });

    getWorkArea().innerHTML.should.equal(after);
  });

  it("does not leak a focused anonymous value into a persistent sibling when ignoreActiveValue is true", function () {
    getWorkArea().innerHTML = `<input type="text"><input type="text" id="other">`;
    const anonymous = getWorkArea().querySelector("input");
    anonymous.focus();
    anonymous.value = "typed";

    Idiomorph.morph(getWorkArea(), `<input type="text" id="other">`, {
      morphStyle: "innerHTML",
      ignoreActiveValue: true,
    });

    document.getElementById("other").value.should.equal("");
  });

  it("does not destroy the focused element when it loses its anonymous wrapper", function () {
    getWorkArea().innerHTML = `<div><div id="focused" tabindex="0"></div></div><p></p>`;
    const focused = document.getElementById("focused");
    focused.focus();

    const after = `<p></p><div id="focused" tabindex="0"></div>`;
    Idiomorph.morph(getWorkArea(), after, { morphStyle: "innerHTML" });

    getWorkArea().innerHTML.should.equal(after);
    (document.getElementById("focused") === focused).should.equal(true);
    if (hasMoveBefore()) {
      assertFocus("focused");
    } else {
      assertNoFocus();
    }
  });

  it("preserves focus state when the focused element's container gains a new id", function () {
    getWorkArea().innerHTML = `<form><input type="text"></form>`;
    const input = getWorkArea().querySelector("input");
    input.focus();

    const after = `<form id="new"><input type="text"></form>`;
    Idiomorph.morph(getWorkArea(), after, { morphStyle: "innerHTML" });

    getWorkArea().innerHTML.should.equal(after);
    (document.activeElement === input).should.equal(true);
  });
});
