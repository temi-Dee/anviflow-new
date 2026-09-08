import "server-only";

function unimplemented(name: string) {
  return async () => {
    throw new Error(`${name} is not implemented`);
  };
}

export const taxRuleService = {
  list: unimplemented("taxRuleService.list"),
  create: unimplemented("taxRuleService.create"),
  update: unimplemented("taxRuleService.update"),
};
