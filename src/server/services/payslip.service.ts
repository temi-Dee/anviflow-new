import "server-only";

function unimplemented(name: string) {
  return async () => {
    throw new Error(`${name} is not implemented`);
  };
}

export const payslipService = {
  listOwn: unimplemented("payslipService.listOwn"),
  getOwnById: unimplemented("payslipService.getOwnById"),
  downloadOwn: unimplemented("payslipService.downloadOwn"),
  listForRun: unimplemented("payslipService.listForRun"),
  generateForRun: unimplemented("payslipService.generateForRun"),
};
