# Recall

Search your lecture notes and practise what you need to remember.

**[Open Recall in your browser](https://saedi.in/labs/recall/)** · [Find an issue](https://github.com/SAEDI-in/recall/issues)

![Recall browser interface](preview.png)

## [Phase 1 walkthrough](https://saedi.in/labs/recall/#study)

Open **Study cards** and try the graph traversal questions. Choose **Try again** to repeat a question or **Got it** to schedule a later review. Import a .txt or Markdown file, select a sentence and choose **Add card** to write your own question.

Notes and review progress live in this browser. Clearing site data removes both. Download saves only the note text. Deleting a note removes its cards. Imports accept up to 50 files of 500 KB each, subject to browser storage limits.

No account, installation, paid service or external API is required. To use it offline, choose **Code → Download ZIP**, extract the folder and open **index.html**. Browser storage for a local file may behave differently from the hosted app.

## Your first contribution

[Issue #1 · Try suggesting tags when a search fails](https://github.com/SAEDI-in/recall/issues/1)

Search for a term that is missing from a tagged notebook. Compare it with an empty notebook. What would help you find the right lecture?

A test report with steps and expected results or a proposed design is welcome in the issue discussion. Check whether someone is working on it before starting. If it is closed, choose another open issue.

## Where this could go

Let students revise a single topic, back up their cards and follow links between related notes. These are possible next steps. Use GitHub issues to suggest priorities.

## Submit a change

1. Pick an issue, check the discussion and describe your approach.
2. Fork this repository and make a branch. You can use GitHub’s web editor. For a local preview, open index.html in your browser.
3. Test the change on a small screen and a desktop. Add a regression test for changes to the core logic.
4. Open a pull request against `SAEDI-in/recall:main`. Explain what changed, include verification steps and add `Closes #123` with the actual issue number. Use sample data in screenshots.

The interface is in index.html, base.css and style.css. The browser interactions are in app.js. The search.js file handles result ranking, tags, the review queue and 1, 3, 7, 14 and 30 day intervals. The shared browser helpers are in ui.js. The optional developer tests use Node’s built-in test runner with `node --test tests/core.test.cjs`.

This free [SAEDI Labs](https://saedi.in/labs) project is licensed under [MIT](LICENSE).
