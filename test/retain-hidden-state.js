describe("Hidden state preservation tests", function () {
  setup();

  it("preserves all non-attribute element state", function () {
    getWorkArea().append(
      make(`
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `),
    );
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
            <div>
              <input type="checkbox" id="second">
              <input type="checkbox" id="first">
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("preserves all non-attribute element state and outerHTML morphStyle", function () {
    const div = make(`
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `);
    getWorkArea().append(div);
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
            <div>
              <input type="checkbox" id="second">
              <input type="checkbox" id="first">
            </div>
        `;
    Idiomorph.morph(div, finalSrc, { morphStyle: "outerHTML" });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("preserves non-attribute state when elements are moved to different levels of the DOM", function () {
    getWorkArea().append(
      make(`
            <div>
              <input type="checkbox" id="first">
              <div>
                <input type="checkbox" id="second">
              </div>
            </div>
        `),
    );
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("preserves non-attribute state when elements are moved between different containers", function () {
    getWorkArea().append(
      make(`
            <div>
              <div id="left">
                <input type="checkbox" id="first">
              </div>
              <div id="right">
                <input type="checkbox" id="second">
              </div>
            </div>
        `),
    );
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
            <div>
              <div id="left">
                <input type="checkbox" id="second">
              </div>
              <div id="right">
                <input type="checkbox" id="first">
              </div>
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("preserves non-attribute state when parents are reorderd", function () {
    getWorkArea().append(
      make(`
            <div>
              <div id="left">
                <input type="checkbox" id="first">
              </div>
              <div id="right">
                <input type="checkbox" id="second">
              </div>
            </div>
        `),
    );
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
            <div>
              <div id="right">
                <input type="checkbox" id="second">
              </div>
              <div id="left">
                <input type="checkbox" id="first">
              </div>
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("duplicate ids on elements aborts matching to avoid invalid morph state", function () {
    // we try to reuse existing ids where possible and has to exclude matching on duplicate ids
    // to avoid losing content
    getWorkArea().append(
      make(`
            <div>
              <div id="left">
                <input type="text" id="first" value="first1">
                <input type="text" id="first" value="first2">
              </div>
              <div id="right">
                <input type="text" id="second" value="second1">
                <input type="text" id="second" value="second2">
              </div>
            </div>
        `),
    );
    document.getElementById("first").focus();

    let finalSrc = `
            <div>
              <div id="left">
                <input type="text" id="second" value="second1">
                <input type="text" id="second" value="second2">
              </div>
              <div id="right">
                <input type="text" id="first" value="first1">
                <input type="text" id="first" value="first2">
              </div>
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
      restoreFocus: false, // to capture current reality of focus loss
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
    // should have lost active element focus because duplicate ids can not be processed properly
    document.activeElement.outerHTML.should.equal(document.body.outerHTML);
  });

  it("duplicate destination ids on elements aborts matching to avoid invalid morph state", function () {
    // exclude matching on duplicate ids to avoid losing content
    getWorkArea().append(
      make(`
            <div>
              <div id="left">
                <input type="text" id="first" value="first1">
              </div>
              <div id="right">
                <input type="text" id="second" value="second1">
              </div>
            </div>
        `),
    );
    document.getElementById("first").focus();

    let finalSrc = `
            <div>
              <div id="left">
                <input type="text" id="second" value="second1">
                <input type="text" id="second" value="second2">
              </div>
              <div id="right">
                <input type="text" id="first" value="first1">
                <input type="text" id="first" value="first2">
              </div>
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
      restoreFocus: false, // to capture current reality of focus loss
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
    // should have lost active element focus because duplicate ids can not be processed properly
    document.activeElement.outerHTML.should.equal(document.body.outerHTML);
  });

  it("preserves all non-attribute element state and outerHTML morphStyle when morphing to two top level nodes", function () {
    // when using outerHTML you can replace one node with two nodes with the state preserving items split and it will just
    // pick one best node to morph and just insert the other nodes so need to check these also retain state
    const div = make(`
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `);
    getWorkArea().append(div);
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
            <div>
              <input type="checkbox" id="second">
            </div>
            <input type="checkbox" id="first">
        `;
    Idiomorph.morph(div, finalSrc, { morphStyle: "outerHTML" });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("preserves all non-attribute element state and outerHTML morphStyle when morphing to two top level nodes with nesting", function () {
    // when using outerHTML you can replace one node with two nodes with the state preserving items split and it will just
    // pick one best node to morph and just insert the other nodes so need to check these also retain state
    const div = make(`
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `);
    getWorkArea().append(div);
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
            <div>
              <input type="checkbox" id="second">
            </div>
            <div>
              <input type="checkbox" id="first">
            </div>
        `;
    Idiomorph.morph(div, finalSrc, { morphStyle: "outerHTML" });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("preserves all non-attribute element state and innerHTML morphStyle when morphing to two top level nodes with nesting", function () {
    getWorkArea().innerHTML = `
      <div>
        <input type="checkbox" id="first">
      </div>
      <div></div><!-- here just to trigger for 100% code coverage getIdInterSectionCount -->
      <div>
        <input type="checkbox" id="second">
      </div>
    `;
    document.getElementById("first").indeterminate = true;
    document.getElementById("second").indeterminate = true;

    let finalSrc = `
      <div>
        <input type="checkbox" id="second">
      </div>
      <div>
        <input type="checkbox" id="first">
      </div>
    `;
    Idiomorph.morph(getWorkArea(), finalSrc, { morphStyle: "innerHTML" });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true, true]);
  });

  it("preserves all non-attribute element state when wrapping element changes tag", function () {
    // just changing the type from div to span of the wrapper causes softmatch to fail so it abandons all hope
    // of morphing and just inserts the node so we need to check this still handles preserving state here.
    const div = make(`
             <div>
               <div><input type="checkbox" id="first"></div>
             </div>
         `);
    getWorkArea().append(div);
    document.getElementById("first").indeterminate = true;

    let finalSrc = `
             <div>
               <span><input type="checkbox" id="first"></span>
             </div>
         `;
    Idiomorph.morph(div, finalSrc, { morphStyle: "outerHTML" });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true]);
  });

  it("preserves all non-attribute element state when wrapping element changes tag at top level", function () {
    // just changing the type from div to span of the top wrapping item with outerHTML morph will cause morphOldNodeTo function
    // to morph the two nodes that don't softmatch that also needs to handle preserving state
    const div = make(`<div><input type="checkbox" id="first"></div>`);
    getWorkArea().append(div);
    document.getElementById("first").indeterminate = true;

    let finalSrc = `<span><input type="checkbox" id="first"></span>`;
    Idiomorph.morph(div, finalSrc, { morphStyle: "outerHTML" });

    getWorkArea().innerHTML.should.equal(finalSrc);
    const states = Array.from(getWorkArea().querySelectorAll("input")).map(
      (e) => e.indeterminate,
    );
    states.should.eql([true]);
  });

  it("moveBefore function fails back to insertBefore if moveBefore fails", function () {
    getWorkArea().append(
      make(`
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `),
    );
    // replace moveBefore function with a boolean which will fail the try catch
    document.getElementById("first").parentNode.moveBefore = true;

    let finalSrc = `
            <div>
              <input type="checkbox" id="second">
              <input type="checkbox" id="first">
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
  });

  it("moveBefore function falls back to insertBefore if moveBefore is missing", function () {
    getWorkArea().append(
      make(`
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `),
    );
    // disable moveBefore function to force it to use insertBefore
    document.getElementById("first").parentNode.moveBefore = undefined;

    let finalSrc = `
            <div>
              <input type="checkbox" id="second">
              <input type="checkbox" id="first">
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
  });

  // A move into another parent restarts running CSS animations, even with moveBefore,
  // so a reorder within one parent must not route nodes through the pantry.
  for (const [name, before, after] of [
    ["reversed", ["a", "b", "c"], ["c", "b", "a"]],
    ["rotated left", ["a", "b", "c", "d"], ["b", "c", "d", "a"]],
    ["rotated right", ["a", "b", "c", "d"], ["d", "a", "b", "c"]],
    ["reordered past a removed anonymous node", ["a", null, "b"], ["b", "a"]],
  ]) {
    it(`keeps IDed siblings in their parent when ${name}`, function () {
      const html = (ids) =>
        `<ul>${ids.map((id) => (id ? `<li id="${id}">${id}</li>` : "<li>x</li>")).join("")}</ul>`;
      const list = make(html(before));
      getWorkArea().append(list);
      const nodes = before
        .filter(Boolean)
        .map((id) => document.getElementById(id));

      const targets = [];
      const { moveBefore } = Element.prototype;
      const { insertBefore } = Node.prototype;
      if (moveBefore) {
        Element.prototype.moveBefore = function (...args) {
          targets.push(this);
          return moveBefore.apply(this, args);
        };
      }
      Node.prototype.insertBefore = function (...args) {
        targets.push(this);
        return insertBefore.apply(this, args);
      };
      try {
        Idiomorph.morph(list, html(after), { morphStyle: "outerHTML" });
      } finally {
        if (moveBefore) Element.prototype.moveBefore = moveBefore;
        Node.prototype.insertBefore = insertBefore;
      }

      getWorkArea().innerHTML.should.equal(html(after));
      nodes.forEach((node) =>
        document.getElementById(node.id).should.equal(node),
      );
      targets.filter((target) => target !== list).should.eql([]);
    });
  }

  // counts moves rather than timing them, so that a quadratic number of moves fails reliably
  for (const [kind, row] of [
    ["IDed siblings", (id) => `<li id="${id}">${id}</li>`],
    ["anonymous siblings", (id) => `<li><input id="${id}"></li>`],
  ]) {
    const ids = Array.from({ length: 20 }, (_, i) => `row${i}`);
    for (const [name, reordered] of [
      ["reversed", [...ids].reverse()],
      ["interleaved", [...ids.slice(10), ...ids.slice(0, 10)].sort(byParity)],
      ["the last is moved to the front", [ids[19], ...ids.slice(0, 19)]],
      ["the first is moved to the end", [...ids.slice(1), ids[0]]],
    ]) {
      it(`moves ${kind} at most once each when ${name}`, function () {
        const html = (ids) => `<ul>${ids.map(row).join("")}</ul>`;
        const list = make(html(ids));
        getWorkArea().append(list);
        const rows = new Map(ids.map((id, i) => [id, list.children[i]]));

        const spies = [sinon.spy(Node.prototype, "insertBefore")];
        if (hasMoveBefore()) {
          spies.push(sinon.spy(Element.prototype, "moveBefore"));
        }
        try {
          Idiomorph.morph(list, html(reordered));
        } finally {
          spies.forEach((spy) => spy.restore());
        }

        getWorkArea().innerHTML.should.equal(html(reordered));
        reordered.forEach((id, i) =>
          list.children[i].should.equal(rows.get(id)),
        );
        const moves = spies.flatMap((spy) => spy.args.map(([node]) => node));
        moves.length.should.equal(new Set(moves).size);
      });
    }
  }

  function byParity(a, b) {
    return (a.slice(3) % 2) - (b.slice(3) % 2);
  }

  it("prefers a skipped sibling to a soft match", function () {
    const list = make(`<ul><li id="a"></li><li id="b"></li><li>x</li></ul>`);
    getWorkArea().append(list);
    const [a, b] = list.children;

    Idiomorph.morph(list, `<ul><li id="b"></li><li id="a"></li></ul>`);

    getWorkArea().innerHTML.should.equal(
      `<ul><li id="b"></li><li id="a"></li></ul>`,
    );
    list.children[0].should.equal(b);
    list.children[1].should.equal(a);
  });

  it("keeps a skipped sibling that moved into another sibling", function () {
    const list = make(`<ul><li id="a"></li><li id="b"></li></ul>`);
    getWorkArea().append(list);
    const [a, b] = list.children;

    const after = `<ul><li id="b"><ol><li id="a"></li></ol></li></ul>`;
    Idiomorph.morph(list, after);

    getWorkArea().innerHTML.should.equal(after);
    document.getElementById("a").should.equal(a);
    document.getElementById("b").should.equal(b);
  });

  it("does not reuse a skipped sibling for a node IDed elsewhere", function () {
    const div = make(
      `<div><ul><li><input id="a"></li><li id="b"></li></ul><ol><li id="c"></li></ol></div>`,
    );
    getWorkArea().append(div);
    const c = document.getElementById("c");

    const after = `<div><ul><li id="b"></li><li id="c"><input id="a"></li></ul><ol></ol></div>`;
    Idiomorph.morph(div, after);

    getWorkArea().innerHTML.should.equal(after);
    document.getElementById("c").should.equal(c);
  });

  it("does not mistake a skipped container for the IDed node inside it", function () {
    const div = make(`<div><div><div id="a"></div></div><p></p></div>`);
    getWorkArea().append(div);
    const a = document.getElementById("a");

    const after = `<div><p></p><div id="a"></div></div>`;
    Idiomorph.morph(div, after);

    getWorkArea().innerHTML.should.equal(after);
    document.getElementById("a").should.equal(a);
  });

  it("reuses a skipped sibling only once when its contents are split", function () {
    const div = make(
      `<div><div><input id="a"><input id="b"></div><b id="c"></b><p></p></div>`,
    );
    getWorkArea().append(div);
    const container = div.firstElementChild;
    const [a, b] = container.children;

    const after = `<div><p></p><div><input id="a"></div><div><input id="b"></div><b id="c"></b></div>`;
    Idiomorph.morph(div, after);

    getWorkArea().innerHTML.should.equal(after);
    div.children[1].should.equal(container);
    document.getElementById("a").should.equal(a);
    document.getElementById("b").should.equal(b);
  });

  it("moveBefore is used if it exists", function () {
    const div = make(`
            <div>
              <input type="checkbox" id="first">
              <input type="checkbox" id="second">
            </div>
        `);
    getWorkArea().append(div);

    let called = false;
    div.moveBefore = function (element, after) {
      called = true;
      return div.insertBefore(element, after);
    };

    let finalSrc = `
            <div>
              <input type="checkbox" id="second">
              <input type="checkbox" id="first">
            </div>
        `;
    Idiomorph.morph(getWorkArea(), finalSrc, {
      morphStyle: "innerHTML",
    });

    getWorkArea().innerHTML.should.equal(finalSrc);
    called.should.be.true;
  });

  it("preserves a persistent element when an anonymous sibling could soft match it", function () {
    getWorkArea().innerHTML = `<div><input id="a"></div><input>`;
    const a = document.getElementById("a");

    const after = `<input id="a">`;
    Idiomorph.morph(getWorkArea(), after, { morphStyle: "innerHTML" });

    getWorkArea().innerHTML.should.equal(after);
    (document.getElementById("a") === a).should.equal(true);
  });

  it("preserves a persistent element when its anonymous wrapper is removed", function () {
    getWorkArea().innerHTML = `<div><div id="a"></div></div>`;
    const a = document.getElementById("a");

    const after = `<div id="a"></div>`;
    Idiomorph.morph(getWorkArea(), after, { morphStyle: "innerHTML" });

    getWorkArea().innerHTML.should.equal(after);
    (document.getElementById("a") === a).should.equal(true);
  });

  it("preserves a persistent element nested in one that has already moved out of the outerHTML target", function () {
    getWorkArea().innerHTML = `<section><div id="a"><div><input id="b"></div></div></section>`;
    const b = document.getElementById("b");

    const after = `<div id="a"><input id="b"></div>`;
    Idiomorph.morph(getWorkArea().firstChild, after, {
      morphStyle: "outerHTML",
    });

    getWorkArea().innerHTML.should.equal(after);
    (document.getElementById("b") === b).should.equal(true);
  });
});
