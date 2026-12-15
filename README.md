# Machine Learning Handbook

Twelve short chapters on core machine learning, from what a model is to ensembles. Each chapter builds on the ones before it, checks your understanding as you go, and has Python you can run in the page.

**Open it here: [omarmuhammadkhattab.github.io/MachineLearningStudyGuide](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/)**

## Contents

| Chapter | Topic | Builds on |
|---------|-------|-----------|
| 01 | [What is Machine Learning?](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/what-is-ml.html) | |
| 02 | [Linear Regression](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/linear-regression.html) | 1 |
| 03 | [Logistic Regression](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/logistic-regression.html) | 2 |
| 04 | [Model Evaluation](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/model-evaluation.html) | 2, 3 |
| 05 | [Overfitting and Regularization](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/overfitting.html) | 2, 4 |
| 06 | [Decision Trees and Random Forest](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/decision-trees.html) | 4, 5 |
| 07 | [Distance and Similarity](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/distances.html) | 1, 6 |
| 08 | [K-Nearest Neighbors](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/knn.html) | 4, 5, 7 |
| 09 | [Clustering](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/clustering.html) | 1, 4, 7, 8 |
| 10 | [Naive Bayes](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/naive-bayes.html) | 3, 4, 5 |
| 11 | [Support Vector Machines](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/svm.html) | 3, 4, 5, 7 |
| 12 | [Ensemble Methods](https://omarmuhammadkhattab.github.io/MachineLearningStudyGuide/ensemble.html) | 2, 4, 5, 6 |

## How a chapter works

1. **Start with the goal.** Each chapter opens with what you will be able to do, which earlier chapters it builds on (with a line on why), and how long reading, coding and the quiz take.
2. **Read in short sections**, each starting from intuition before the maths.
3. **Answer a quick check** after the main sections, so you know an idea landed before you build on it.
4. **Play with a figure** in six chapters: fit a line by hand, bend the logistic curve, watch a polynomial overfit, measure distances, ask KNN's neighbours and step through K-means.
5. **Step through a worked example** one step at a time, with real numbers you can check by hand.
6. **Write some Python** in the page. **Run** shows your output, **Check** runs tests on your code, and **Solution** shows a worked answer.
7. **Take the review quiz.** It mixes in two questions from earlier chapters so they stay fresh. Score 80% to mark the chapter done.

Progress (sections read, code passed, quiz score and where you stopped) is saved in your own browser, and the contents page shows it with a Continue button. Nothing is sent anywhere.

Why it is built this way, and what we learned from other learning sites, is in [DESIGN-NOTES.md](DESIGN-NOTES.md).

## Building the site

The pages are generated. Edit the source in `src/`, then rebuild:

```bash
npm install          # installs jsdom, used by the build and the tests
npm run build        # writes index.html and one page per chapter to the repo root
npm test             # loads every page and exercises quizzes, figures and code
```

- `src/chapters.json` holds the text, quiz questions and exercises for all twelve chapters.
- `src/build.js` turns it into static pages.
- `src/style.css`, `src/chapter.js`, `src/fig-kit.js` and `src/fig-*.js` are inlined into each page.

Python runs in the browser with [Skulpt](https://skulpt.org), so exercises use plain Python (no NumPy or scikit-learn). Building KNN or K-means by hand is the point. Maths is pre-rendered with KaTeX, whose stylesheet loads from a CDN.

## Contributing

Corrections, better questions and new exercises are welcome. Open an issue or a pull request.
