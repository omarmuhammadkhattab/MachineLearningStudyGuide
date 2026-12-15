# Machine Learning Handbook

An interactive, single-file study guide covering the core concepts of machine learning. Built for beginners and practitioners who want a rigorous but approachable reference — from first principles through ensemble methods.

**Open it here: [omarmuhammadkhattab.github.io/MachineLearningStudyGuide](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/)**

## Contents

The guide is structured as a narrative arc rather than an isolated list of algorithms. Each chapter builds on the previous one.

| Chapter | Topic |
|---------|-------|
| 01 | What is Machine Learning? |
| 02 | Linear Regression |
| 03 | Logistic Regression |
| 04 | Model Evaluation |
| 05 | Overfitting and Regularization |
| 06 | Decision Trees and Random Forest |
| 07 | Distance and Similarity |
| 08 | K-Nearest Neighbors |
| 09 | Clustering |
| 10 | Naive Bayes |
| 11 | Support Vector Machines |
| 12 | Ensemble Methods |

Every chapter has a direct link, for example [`#knn`](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/#knn) or [`#knn/practice`](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/#knn/practice).

## Features

Each chapter is a short guided path of up to five steps. A button at the end of each step takes you to the next one, and finished steps get a check mark:

1. **Learn** — The full explanation, open on one page with an outline at the top. Every chapter starts with the intuition, works through an example with real numbers you can check by hand, and ends by showing how the idea connects to earlier and later chapters
2. **See it** — Interactive visualizations (gradient descent, decision boundaries, bias and variance, KNN, K-Means and more)
3. **Recap** — Condensed key-point cards and a "watch out" note for quick revision
4. **Quiz** — An 8-question quiz with explanations. Answer options are shuffled on every attempt, and the results page shows your answer next to the correct one
5. **Code** — A Python exercise with TODOs to fill in. **Run** shows your output, **Check** runs automatic checks on your code, and **Solution** shows a worked answer

All code runs directly in the browser via [Skulpt](https://skulpt.org). No installation, no server, no account. Python loads only when you open a Code step, so the handbook opens quickly on a phone, and a program that loops forever is stopped after 10 seconds without freezing the page.

Your finished steps, best quiz scores, passed exercises, code drafts and last open chapter are saved in your own browser (`localStorage`), so you can close the tab and pick up where you left off: the home page shows every chapter with your progress and a Continue button. Nothing is sent anywhere.

The site also works from the keyboard: Tab through chapters, sections, quiz options and buttons, use the arrow keys to move between steps, and press Escape to close the chapter menu on mobile.

## Usage

Use the [live site](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/), or download `index.html` and open it in any modern browser. That is the entire application. An internet connection is needed, because fonts and the libraries (CodeMirror, Skulpt, KaTeX, Chart.js) load from public CDNs.

Alternatively, serve it with any static file server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Design Decisions

**Single file.** Everything — HTML, CSS, JavaScript, and all content — lives in one file. No build step and no framework. The only network requests are for fonts and the CodeMirror, Skulpt, KaTeX and Chart.js libraries from public CDNs.

**No backend.** Code execution uses Skulpt, a Python-to-JavaScript compiler. This means pure Python only — no NumPy, Pandas, or scikit-learn. All challenges are implemented from scratch, which is intentional: building KNN or K-Means by hand is a better learning exercise than calling `.fit()`.

**Narrative ordering.** Topics are sequenced so each chapter provides context for the next. Model Evaluation (Ch. 04) comes immediately after seeing two algorithms — so the question "but is it any good?" feels real. Overfitting (Ch. 05) is covered before introducing additional algorithms, so every algorithm after it is taught with that lens already in place.

## Browser Compatibility

Tested in Chrome, Firefox, Safari, and Edge. Requires JavaScript enabled. Mobile-responsive with a collapsible sidebar.

## Contributing

Content corrections, additional quiz questions, and improved coding challenges are welcome. Open an issue or submit a pull request.

For structural changes to chapters or the addition of new topics, please open an issue first to discuss the approach.
