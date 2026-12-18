# Recall

Find ideas across notes and Markdown files in your browser.

**[Open Recall in your browser](https://saedi-in.github.io/recall/)** · [Find an issue](https://github.com/SAEDI-in/recall/issues)

![Recall browser interface](preview.png)

## Try it

Search for workshop, edit a sample note or drop in a .txt or .md file. Use a quoted phrase, a #tag or the Starred filter to narrow your results.

Notes are stored in this browser on this device. Download important notes before clearing site data. Imports accept up to 50 files of 500 KB each, subject to browser storage limits.

No account, installation, paid service or external API is required. To use it offline, choose **Code → Download ZIP**, extract the folder and open **index.html**. Browser storage for a local file may behave differently from the hosted app.

## Contribute

1. Pick an issue, check the discussion and describe your approach.
2. Fork this repository and make a branch. You can use GitHub’s web editor. For a local preview, open index.html in your browser.
3. Test the change on a small screen and a desktop. Add a regression test for changes to the core logic.
4. Open a pull request against `SAEDI-in/recall:main`. Explain what changed, include verification steps and add `Closes #123` with the actual issue number. Use sample data in screenshots.

The interface is in index.html, base.css and style.css. The browser interactions are in app.js. The search.js file handles query parsing, tag extraction and result ranking. The shared browser helpers are in ui.js. The optional developer tests use Node’s built-in test runner with `node --test tests/core.test.cjs`.

This free [SAEDI Labs](https://github.com/SAEDI-in) project is licensed under [MIT](LICENSE).
