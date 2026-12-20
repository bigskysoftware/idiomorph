describe("Option to forcibly restore focus after morph", function () {
  setup();

  function assertFocusPreservationWithoutMoveBefore(
    before,
    after,
    focusId,
    selection,
    restoreFocus = true,
  ) {
    getWorkArea().innerHTML = before;
    for (const elt of getWorkArea().querySelectorAll("input")) {
      elt.parentElement.moveBefore = undefined;
    }
    setFocusAndSelection(focusId, selection);
    Idiomorph.morph(getWorkArea(), after, {
      morphStyle: "innerHTML",
      restoreFocus: restoreFocus,
    });
    getWorkArea().innerHTML.should.equal(after);
  }

  describe("defaults to on", function () {
    it("restores focus and selection state when morphing inside another document", function () {
      let iframe = document.createElement("iframe");
      getWorkArea().append(iframe);
      let foreignDocument = iframe.contentDocument;
      foreignDocument.body.innerHTML = `<input type="text" id="focused" value="abc"><input type="text" id="other">`;
      let input = foreignDocument.getElementById("focused");
      input.focus();
      input.setSelectionRange(1, 2);
      foreignDocument.body.moveBefore = undefined;

      Idiomorph.morph(
        foreignDocument.body,
        `<input type="text" id="other"><input type="text" id="focused" value="abc">`,
        { morphStyle: "innerHTML" },
      );

      let focused = foreignDocument.getElementById("focused");
      (foreignDocument.activeElement === focused).should.equal(true);
      focused.selectionStart.should.equal(1);
      focused.selectionEnd.should.equal(2);
    });

    it("restores focus and selection state with outerHTML morphStyle", function () {
      const div = make(`
        <div>
          <input type="text" id="focused" value="abc">
          <input type="text" id="other">
        </div>
      `);
      getWorkArea().append(div);
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(div, finalSrc, {
        morphStyle: "outerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state when elements are moved to different levels of the DOM", function () {
      getWorkArea().innerHTML = `
        <div>
          <input type="text" id="other">
          <div>
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "a");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "a");
    });

    it("restores focus and selection state when elements are moved between different containers", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="left">
            <input type="text" id="other">
          </div>
          <div id="right">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state when parents are reorderd", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="right">
            <input type="text" id="other">
          </div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state with outerHTML morphStyle", function () {
      const div = make(`
        <div>
          <input type="text" id="focused" value="abc">
          <input type="text" id="other">
        </div>
      `);
      getWorkArea().append(div);
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(div, finalSrc, {
        morphStyle: "outerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state when elements are moved to different levels of the DOM", function () {
      getWorkArea().innerHTML = `
        <div>
          <input type="text" id="other">
          <div>
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state when elements are moved between different containers", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="left">
            <input type="text" id="other">
          </div>
          <div id="right">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state when parents are reordered", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="right">
            <input type="text" id="other">
          </div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state when the outerHTML target is wrapped", function () {
      getWorkArea().innerHTML = `<input type="text" id="focused" value="abc">`;
      getWorkArea().moveBefore = undefined;
      setFocusAndSelection("focused", "b");

      const after = `<div><input type="text" id="focused" value="abc"></div>`;
      Idiomorph.morph(getWorkArea().firstChild, after, {
        morphStyle: "outerHTML",
      });

      getWorkArea().innerHTML.should.equal(after);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state when the outerHTML target is unwrapped", function () {
      getWorkArea().innerHTML = `<div><input type="text" id="focused" value="abc"></div>`;
      getWorkArea().moveBefore = undefined;
      setFocusAndSelection("focused", "b");

      const after = `text<input type="text" id="focused" value="abc">`;
      Idiomorph.morph(getWorkArea().firstChild, after, {
        morphStyle: "outerHTML",
      });

      getWorkArea().innerHTML.should.equal(after);
      assertFocusAndSelection("focused", "b");
    });

    it("restores focus and selection state with a textarea", function () {
      getWorkArea().innerHTML = `
        <div>
          <textarea id="focused">abc</textarea>
          <textarea id="other"></textarea>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <textarea id="other"></textarea>
          <textarea id="focused">abc</textarea>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("does nothing if a non input/textarea el is focused", function () {
      getWorkArea().innerHTML = `
        <div>
          <p id="focused"></p>
          <p id="other"></p>
        </div>
      `;
      setFocus("focused");

      let finalSrc = `
        <div>
          <p id="other"></p>
          <p id="focused"></p>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertNoFocus();
    });

    it("does not throw if the saved id resolves to a non-input element after morph", function () {
      getWorkArea().innerHTML = `
        <div>
          <input type="text" id="focused" value="abc">
        </div>`;
      setFocusAndSelection("focused", "b");

      // after the morph nothing input-like has id="focused"; a <div> does
      const after = `
        <div>
          <div id="focused">replaced</div>
        </div>`;
      (function () {
        Idiomorph.morph(getWorkArea(), after, {
          morphStyle: "innerHTML",
          restoreFocus: true,
        });
      }).should.not.throw();

      getWorkArea().innerHTML.should.equal(after);
      assertNoFocus();
    });

    it("restores focus to an id containing selector syntax", function () {
      getWorkArea().innerHTML = `
        <div>
          <input type="text" id="a\\b" value="abc">
        </div>`;
      setFocusAndSelection("a\\b", "b");

      // the tag change means the element is rebuilt, so focus has to be restored by id
      Idiomorph.morph(
        getWorkArea(),
        `
        <div>
          <textarea id="a\\b">abc</textarea>
        </div>`,
        { morphStyle: "innerHTML" },
      );

      assertFocus("a\\b");
    });

    it("does not throw for input types that reject setSelectionRange", function () {
      getWorkArea().innerHTML = `
        <div>
          <input type="number" id="focused" value="123">
          <input type="number" id="other">
        </div>`;
      // type=number does not support selection, so set focus only
      setFocus("focused");

      const after = `
        <div>
          <input type="number" id="other">
          <input type="number" id="focused" value="123">
        </div>`;
      (function () {
        Idiomorph.morph(getWorkArea(), after, {
          morphStyle: "innerHTML",
          restoreFocus: true,
        });
      }).should.not.throw();

      getWorkArea().innerHTML.should.equal(after);
    });

    it("does not restore selection if selection still set or changed", function () {
      getWorkArea().innerHTML = `
          <div>
            <input type="text" id="focused" value="abc">
            <input type="text" id="other">
          </div>`;
      const after = `
          <div>
            <input type="text" id="other">
            <input type="text" id="focused" value="abc">
          </div>`;
      setFocusAndSelection("focused", "b");
      Idiomorph.morph(getWorkArea(), after, {
        morphStyle: "innerHTML",
        restoreFocus: true,
        callbacks: {
          beforeNodeMorphed: function () {
            // simulate changing the focus selection during morphing
            setFocusAndSelection("focused", "c");
          },
        },
      });
      getWorkArea().innerHTML.should.equal(after);
      assertFocusAndSelection("focused", "c");
    });
  });

  describe("with option off", function () {
    it("retains focus and selection state with outerHTML morphStyle", function () {
      const div = make(`
        <div>
          <input type="text" id="focused" value="abc">
          <input type="text" id="other">
        </div>
      `);
      getWorkArea().append(div);
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(div, finalSrc, {
        morphStyle: "outerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("retains focus when elements are moved to different levels of the DOM", function () {
      getWorkArea().innerHTML = `
        <div>
          <input type="text" id="other">
          <div>
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      if (hasMoveBefore()) {
        assertFocusAndSelection("focused", "b");
      } else {
        assertNoFocus();
      }
    });

    it("retains focus when elements are moved between different containers", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="left">
            <input type="text" id="other">
          </div>
          <div id="right">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      if (hasMoveBefore()) {
        assertFocusAndSelection("focused", "b");
      } else {
        assertNoFocus();
      }
    });

    it("retains focus and selection state when parents are reorderd", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="right">
            <input type="text" id="other">
          </div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("retains focus and selection state with outerHTML morphStyle", function () {
      const div = make(`
        <div>
          <input type="text" id="focused" value="abc">
          <input type="text" id="other">
        </div>
      `);
      getWorkArea().append(div);
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(div, finalSrc, {
        morphStyle: "outerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("retains focus when elements are moved to different levels of the DOM", function () {
      getWorkArea().innerHTML = `
        <div>
          <input type="text" id="other">
          <div>
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <input type="text" id="other">
          <input type="text" id="focused" value="abc">
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      if (hasMoveBefore()) {
        assertFocusAndSelection("focused", "b");
      } else {
        assertNoFocus();
      }
    });

    it("retains focus when elements are moved between different containers", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="left">
            <input type="text" id="other">
          </div>
          <div id="right">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      if (hasMoveBefore()) {
        assertFocusAndSelection("focused", "b");
      } else {
        assertNoFocus();
      }
    });

    it("retains focus and selection state when parents are reordered", function () {
      getWorkArea().innerHTML = `
        <div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
          <div id="right">
            <input type="text" id="other">
          </div>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <div id="right">
            <input type="text" id="other">
          </div>
          <div id="left">
            <input type="text" id="focused" value="abc">
          </div>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("retains focus and selection state with a textarea", function () {
      getWorkArea().innerHTML = `
        <div>
          <textarea id="focused">abc</textarea>
          <textarea id="other"></textarea>
        </div>
      `;
      setFocusAndSelection("focused", "b");

      let finalSrc = `
        <div>
          <textarea id="other"></textarea>
          <textarea id="focused">abc</textarea>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertFocusAndSelection("focused", "b");
    });

    it("does nothing if a non input/textarea el is focused", function () {
      getWorkArea().innerHTML = `
        <div>
          <p id="focused"></p>
          <p id="other"></p>
        </div>
      `;
      setFocus("focused");

      let finalSrc = `
        <div>
          <p id="other"></p>
          <p id="focused"></p>
        </div>
      `;
      Idiomorph.morph(getWorkArea(), finalSrc, {
        morphStyle: "innerHTML",
        restoreFocus: false,
      });

      getWorkArea().innerHTML.should.equal(finalSrc);
      assertNoFocus();
    });
  });

  describe("with option on but moveBefore disabled", function () {
    it("preserves focus state and outerHTML morphStyle", function () {
      assertFocusPreservationWithoutMoveBefore(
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
      assertFocus("focused");
    });

    it("preserves focus state when elements are moved to different levels of the DOM", function () {
      assertFocusPreservationWithoutMoveBefore(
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
      );
      assertFocus("focused");
    });

    it("restores focus state with reparented numeric id", function () {
      assertFocusPreservationWithoutMoveBefore(
        `
        <div>
          <input type="text" id="other">
          <div>
            <input type="text" id="1" value="abc">
          </div>
        </div>`,
        `
        <div>
          <input type="text" id="other">
          <input type="text" id="1" value="abc">
        </div>`,
        "1",
        "b",
      );
    });

    it("preserves focus state when focused element is moved between anonymous containers", function () {
      assertFocusPreservationWithoutMoveBefore(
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
      );
      assertFocus("focused");
    });

    it("preserves focus state when elements are moved between IDed containers", function () {
      assertFocusPreservationWithoutMoveBefore(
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
      );
      assertFocus("focused");
    });
  });

  describe("with option off but moveBefore disabled", function () {
    it("preserves focus state and outerHTML morphStyle", function () {
      assertFocusPreservationWithoutMoveBefore(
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
        false,
      );
      assertFocus("focused");
    });

    it("does not preserves focus state when elements are moved to different levels of the DOM", function () {
      assertFocusPreservationWithoutMoveBefore(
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
        false,
      );
      assertNoFocus("focused");
    });

    it("does not preserves focus state when focused element is moved between anonymous containers", function () {
      assertFocusPreservationWithoutMoveBefore(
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
        false,
      );
      assertNoFocus("focused");
    });

    it("does not preserves focus state when elements are moved between IDed containers", function () {
      assertFocusPreservationWithoutMoveBefore(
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
        false,
      );
      assertNoFocus("focused");
    });
  });
});
