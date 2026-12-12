import '@testing-library/jest-dom/vitest';

// jsdom has no modal dialogs yet. This covers what the app uses: opening, closing and the close event
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function (returnValue = '') {
  this.open = false;
  this.returnValue = returnValue;
  this.dispatchEvent(new Event('close'));
};
