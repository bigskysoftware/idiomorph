describe("Morphing inside a shadow root", function () {
  setup();

  function makeShadowRoot(html, parent = getWorkArea()) {
    const host = parent.ownerDocument.createElement("div");
    parent.append(host);
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<div>${html}</div>`;
    return root;
  }

  function disableMoveBefore(root) {
    for (const node of [root, ...root.querySelectorAll("*")]) {
      node.moveBefore = undefined;
    }
  }

  // chai hangs the test runner when it tries to inspect some nodes, so assert on booleans
  function assertSame(actual, expected) {
    (actual === expected).should.equal(true);
  }

  const morphs = {
    "innerHTML of an element": (root, html, config) =>
      Idiomorph.morph(root.firstChild, html, {
        morphStyle: "innerHTML",
        ...config,
      }),
    "outerHTML of a direct child": (root, html, config) =>
      Idiomorph.morph(root.firstChild, `<div>${html}</div>`, {
        morphStyle: "outerHTML",
        ...config,
      }),
    "innerHTML of the shadow root itself": (root, html, config) =>
      Idiomorph.morph(root, `<div>${html}</div>`, {
        morphStyle: "innerHTML",
        ...config,
      }),
    "outerHTML of the shadow root itself": (root, html, config) =>
      Idiomorph.morph(root, `<div>${html}</div>`, {
        morphStyle: "outerHTML",
        ...config,
      }),
  };

  for (const [target, morph] of Object.entries(morphs)) {
    describe(target, function () {
      for (const option of ["ignoreActive", "ignoreActiveValue"]) {
        it(`${option} keeps the value being typed`, function () {
          const root = makeShadowRoot(
            `<span>0</span><input id="focused" value="old">`,
          );
          const input = root.getElementById("focused");
          input.focus();
          input.value = "typed";

          morph(root, `<span>1</span><input id="focused" value="new">`, {
            [option]: true,
          });

          input.value.should.equal("typed");
          input.getAttribute("value").should.equal("old");
          root.querySelector("span").textContent.should.equal("1");
        });
      }

      it("restores focus and selection state when the focused element is reparented", function () {
        const root = makeShadowRoot(`<p></p><input id="focused" value="abc">`);
        const input = root.getElementById("focused");
        input.focus();
        input.setSelectionRange(1, 2);
        disableMoveBefore(root);

        morph(root, `<p><input id="focused" value="abc"></p>`);

        assertSame(root.activeElement, input);
        input.selectionStart.should.equal(1);
        input.selectionEnd.should.equal(2);
      });

      it("preserves focus when elements are swapped", function () {
        const root = makeShadowRoot(`<input id="focused"><input id="other">`);
        const input = root.getElementById("focused");
        input.focus();
        disableMoveBefore(root);

        morph(root, `<input id="other"><input id="focused">`, {
          restoreFocus: false,
        });

        root
          .querySelector("div")
          .innerHTML.should.equal(`<input id="other"><input id="focused">`);
        assertSame(root.activeElement, input);
      });
    });
  }

  it("ignoreActiveValue keeps the value being typed in an iframe", function () {
    const iframe = document.createElement("iframe");
    getWorkArea().append(iframe);
    const root = makeShadowRoot(
      `<span>0</span><input id="focused">`,
      iframe.contentDocument.body,
    );
    const input = root.getElementById("focused");
    input.focus();
    input.value = "typed";

    Idiomorph.morph(root.firstChild, `<span>1</span><input id="focused">`, {
      morphStyle: "innerHTML",
      ignoreActiveValue: true,
    });

    input.value.should.equal("typed");
    root.querySelector("span").textContent.should.equal("1");
  });

  it("ignoreActiveValue keeps the value when the target is the focused element", function () {
    const root = makeShadowRoot("");
    root.innerHTML = `<input class="old">`;
    const input = root.firstChild;
    input.focus();
    input.value = "typed";

    Idiomorph.morph(input, `<input class="new">`, { ignoreActiveValue: true });

    input.value.should.equal("typed");
    input.className.should.equal("new");
  });

  it("ignoreActiveValue keeps the content of a focused contenteditable", function () {
    const root = makeShadowRoot(
      `<p id="focused" contenteditable="true">old</p>`,
    );
    const editable = root.getElementById("focused");
    editable.focus();
    editable.textContent = "typed";

    Idiomorph.morph(
      root.firstChild,
      `<p id="focused" contenteditable="true">new</p>`,
      { morphStyle: "innerHTML", ignoreActiveValue: true },
    );

    editable.textContent.should.equal("typed");
  });

  it("doesn't refocus an element that kept its focus", function () {
    const root = makeShadowRoot(`<input id="focused">`);
    const input = root.getElementById("focused");
    input.focus();
    const focus = sinon.spy(input, "focus");

    Idiomorph.morph(root.firstChild, `<input id="focused" class="new">`, {
      morphStyle: "innerHTML",
    });

    input.className.should.equal("new");
    assertSame(root.activeElement, input);
    focus.callCount.should.equal(0);
  });

  it("leaves focus alone when it is outside the shadow root", function () {
    const outside = make(`<input id="focused">`);
    getWorkArea().append(outside);
    const root = makeShadowRoot(`<input id="focused">`);
    const inside = root.getElementById("focused");
    inside.value = "stale";
    outside.focus();

    Idiomorph.morph(root.firstChild, `<p><input id="focused"></p>`, {
      morphStyle: "innerHTML",
      ignoreActiveValue: true,
    });

    inside.value.should.equal("");
    assertSame(document.activeElement, outside);
  });

  const detachedTargets = {
    element: () => document.createElement("div"),
    "document fragment": () => document.createDocumentFragment(),
    "shadow root": () =>
      document.createElement("div").attachShadow({ mode: "open" }),
  };

  for (const [name, makeTarget] of Object.entries(detachedTargets)) {
    it(`morphs a detached ${name} while something else has focus`, function () {
      const outside = make(`<input id="focused">`);
      getWorkArea().append(outside);
      outside.focus();
      const target = makeTarget();
      target.append(make(`<input id="focused">`));
      const input = target.firstChild;
      input.value = "stale";

      Idiomorph.morph(target, `<p><input id="focused"></p>`, {
        morphStyle: "innerHTML",
        ignoreActive: true,
        ignoreActiveValue: true,
      });

      target.firstChild.outerHTML.should.equal(`<p><input id="focused"></p>`);
      assertSame(target.firstChild.firstChild, input);
      input.value.should.equal("");
      assertSame(document.activeElement, outside);
    });
  }
});
