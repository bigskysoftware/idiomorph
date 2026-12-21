describe("Form fields that shadow their form's properties", function () {
  setup();

  // every property a field can shadow, not only the ones idiomorph reads today
  // plus activeElement, which forms lack, but we read it from a detached target's root
  const names = ["activeElement"];
  for (const name in document.createElement("form")) names.push(name);

  const morphWorkArea = (html) =>
    Idiomorph.morph(getWorkArea(), html, { morphStyle: "innerHTML" });

  function assertNoNameBreaks({ before, after, kept, morph = morphWorkArea }) {
    const failures = [];
    for (const name of names) {
      const field = `<input name="${name}">`;
      getWorkArea().innerHTML = before(field);
      const keptElements = [...getWorkArea().querySelectorAll(kept)];
      try {
        morph(after(field));
      } catch (error) {
        failures.push(`${name}: ${error}`);
        continue;
      }
      if (getWorkArea().innerHTML !== after(field)) {
        failures.push(`${name}: wrong html`);
      }
      const newElements = [...getWorkArea().querySelectorAll(kept)];
      if (keptElements.some((element, i) => element !== newElements[i])) {
        failures.push(`${name}: replaced an element`);
      }
    }
    failures.should.eql([]);
  }

  it("morphs a form's attributes and children", function () {
    assertNoNameBreaks({
      before: (field) =>
        `<form class="a" lang="en"><p>1</p><b>x</b>${field}</form>`,
      after: (field) => `<form class="b"><p>2</p>${field}<i>new</i></form>`,
      kept: "form, input",
      morph: (html) => {
        getWorkArea().querySelector("input").focus();
        morphWorkArea(html);
      },
    });
  });

  it("moves a form to another parent", function () {
    assertNoNameBreaks({
      before: (field) =>
        `<div><form id="f">${field}</form></div><section></section>`,
      after: (field) =>
        `<div></div><section><form id="f">${field}</form></section>`,
      kept: "form",
    });
  });

  it("moves an element into a new form", function () {
    assertNoNameBreaks({
      before: () => `<input id="i">`,
      after: (field) => `<form>${field}<input id="i"></form>`,
      kept: "#i",
      morph: (html) => {
        const input = getWorkArea().querySelector("#i");
        input.focus();
        Idiomorph.morph(getWorkArea(), html, {
          morphStyle: "innerHTML",
          restoreFocus: false,
        });
        if (hasMoveBefore() && document.activeElement !== input) {
          throw "lost focus";
        }
        if (!(getWorkArea().firstChild instanceof HTMLFormElement)) {
          throw "not a real form";
        }
      },
    });
  });

  it("moves an element out of a form", function () {
    assertNoNameBreaks({
      before: (field) => `<form>${field}<i id="i"></i></form>`,
      after: (field) => `<form>${field}</form><i id="i"></i>`,
      kept: "i",
    });
  });

  it("keeps the siblings of a prepended node", function () {
    assertNoNameBreaks({
      before: (field) => `<b>1</b><b>2</b><form>${field}</form>`,
      after: (field) => `<form>${field}</form><b>1</b><b>2</b>`,
      kept: "b",
    });
    assertNoNameBreaks({
      before: (field) => `<form>${field}</form><form>${field}</form><p></p>`,
      after: (field) => `<p></p><form>${field}</form><form>${field}</form>`,
      kept: "form",
    });
  });

  it("moves forms that a match skipped", function () {
    assertNoNameBreaks({
      before: (field) =>
        `<form id="f">${field}</form><form>${field}<i id="i"></i></form><b></b><p id="p"></p>`,
      after: (field) =>
        `<p id="p"></p><form id="f">${field}</form><form>${field}<i id="i"></i></form>`,
      kept: "form",
    });
  });

  it("moves a wrapper around a form that a match skipped", function () {
    assertNoNameBreaks({
      before: (field) =>
        `<div><form>${field}<i id="i"></i></form></div><p id="p"></p>`,
      after: (field) =>
        `<p id="p"></p><div><form>${field}<i id="i"></i></form></div>`,
      kept: "div, form",
    });
  });

  it("removes a form that a match skipped, once its contents are reused elsewhere", function () {
    assertNoNameBreaks({
      before: (field) => `<form>${field}<i id="i"></i></form><p id="p"></p>`,
      after: () => `<p id="p"><i id="i"></i></p>`,
      kept: "i",
    });
  });

  it("removes forms and the nodes after them", function () {
    assertNoNameBreaks({
      before: (field) =>
        `<form>${field}</form><b></b><p>kept</p><form>${field}</form><b></b>`,
      after: () => `<p>kept</p>`,
      kept: "p",
    });
  });

  it("morphs the outerHTML of a form with a sibling", function () {
    assertNoNameBreaks({
      before: (field) =>
        `<form>${field}<u><i id="i"></i></u><s></s></form><hr>`,
      after: (field) => `<form>${field}<s></s><i id="i"></i></form><hr>`,
      kept: "form, input, i, hr",
      morph: (html) =>
        Idiomorph.morph(
          getWorkArea().querySelector("form"),
          html.replace("<hr>", ""),
        ),
    });
  });

  it("restores focus inside a form", function () {
    assertNoNameBreaks({
      before: (field) => `<form>${field}<input id="i"></form>`,
      after: (field) => `<form>${field}<textarea id="i"></textarea></form>`,
      kept: "form",
      morph: (html) => {
        getWorkArea().querySelector("#i").focus();
        Idiomorph.morph(getWorkArea().querySelector("form"), html);
        assertFocus("i");
      },
    });
  });

  it("morphs the innerHTML of a form", function () {
    assertNoNameBreaks({
      before: (field) => `<form>${field}<i id="i"></i></form>`,
      after: (field) => `<form>${field}<p><i id="i"></i></p></form>`,
      kept: "form, input, i",
      morph: (html) => {
        const morphedNodes = Idiomorph.morph(
          getWorkArea().querySelector("form"),
          html.replace(/<\/?form>/g, ""),
          { morphStyle: "innerHTML" },
        );
        morphedNodes.length.should.equal(2);
      },
    });
  });

  it("morphs one child of a form", function () {
    assertNoNameBreaks({
      before: (field) => `<form><u><input id="i"></u>${field}</form>`,
      after: (field) => `<form><b></b><input id="i">${field}</form>`,
      kept: "form, input",
      morph: () => {
        const input = getWorkArea().querySelector("#i");
        input.focus();
        Idiomorph.morph(
          getWorkArea().querySelector("u"),
          `<b></b><input id="i">`,
          { restoreFocus: false },
        );
        if (hasMoveBefore() && document.activeElement !== input) {
          throw "lost focus";
        }
      },
    });
  });

  it("morphs a detached form", function () {
    assertNoNameBreaks({
      before: (field) =>
        `<form class="a">${field.replace(">", ` id="f">`)}<i id="i"></i><p>1</p></form>`,
      after: (field) =>
        `<form class="b">${field.replace(">", ` id="f" title="new" value="new">`)}<p>2</p><i id="i"></i></form>`,
      kept: "form, input, i",
      morph: (html) => {
        const form = getWorkArea().querySelector("form");
        const field = getWorkArea().querySelector("input");
        field.value = "typed";
        getWorkArea().removeChild(form);
        // nothing is active in a detached form, so its field should still be updated
        Idiomorph.morph(form, html, {
          ignoreActive: true,
          ignoreActiveValue: true,
        });
        getWorkArea().append(form);
        if (field.value !== "new") throw "kept the typed value";
      },
    });
  });

  it("morphs a detached form whose field moves", function () {
    assertNoNameBreaks({
      before: (field) => `<form>${field}<b>1</b></form>`,
      after: (field) => `<form><b>2</b>${field}</form>`,
      kept: "form, b",
      morph: (html) => {
        const form = getWorkArea().querySelector("form");
        getWorkArea().removeChild(form);
        Idiomorph.morph(form, html);
        getWorkArea().append(form);
      },
    });
  });

  it("accepts a detached form as new content", function () {
    assertNoNameBreaks({
      before: (field) => `<form>${field}<p>1</p></form>`,
      after: (field) => `<form>${field}<p>2</p></form>`,
      kept: "form, input, p",
      morph: (html) =>
        Idiomorph.morph(getWorkArea().querySelector("form"), make(html)),
    });
  });

  it("accepts a form with siblings as new content", function () {
    assertNoNameBreaks({
      before: (field) => `<form id="f">${field}<p id="p">1</p></form>`,
      after: (field) => `<form id="f">${field}<b></b><p id="p">2</p></form>`,
      kept: "form, input, p",
      morph: (html) => {
        const parent = make(`<div>${html}${html}<hr></div>`);
        Idiomorph.morph(
          getWorkArea().querySelector("form"),
          parent.children[1],
        );
      },
    });
  });

  it("accepts the first child of a form as new content", function () {
    assertNoNameBreaks({
      before: (field) => `<form><p>1</p>${field}</form>`,
      after: (field) => `<form><p>2</p>${field}</form>`,
      kept: "form, p, input",
      morph: (html) => {
        // reading form.firstChild here would hit the very shadowing we're testing
        const template = document.createElement("template");
        template.innerHTML = html;
        const firstChild = template.content.querySelector("p");
        Idiomorph.morph(getWorkArea().querySelector("p"), firstChild);
      },
    });
  });

  it("accepts a form from another document as new content", function () {
    const iframe = document.createElement("iframe");
    document.body.append(iframe);
    const foreignParent = iframe.contentDocument.createElement("div");
    assertNoNameBreaks({
      before: (field) => `<u><form id="f">${field}</form></u>`,
      after: (field) => `<form id="f">${field}</form>`,
      kept: "form, input",
      morph: (html) => {
        foreignParent.innerHTML = html;
        const foreignForm = foreignParent.firstElementChild;
        foreignParent.removeChild(foreignForm);
        Idiomorph.morph(getWorkArea().querySelector("u"), foreignForm);
      },
    });
    iframe.remove();
  });
});
