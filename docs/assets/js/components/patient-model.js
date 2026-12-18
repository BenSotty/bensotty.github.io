// Patient model of the advice pages (.patient-model, docs/_includes/patient-model.html).
// three.js is heavy: webpack puts it in a separate file, loaded only by the pages that show the model.
export function initPatientModels() {
  const figures = document.querySelectorAll('.patient-model');

  if (figures.length === 0) {
    return;
  }

  import('./patient-model-scene')
    .then(({ drawPatientModel }) => {
      for (const figure of figures) {
        drawPatientModel(figure);
      }
    })
    .catch(() => {
      for (const figure of figures) {
        figure.dataset.state = 'error';
      }
    });
}
