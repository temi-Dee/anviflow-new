import "server-only";

function unimplemented(name: string) {
  return async () => {
    throw new Error(`${name} is not implemented`);
  };
}

export const userService = {
  list: unimplemented("userService.list"),
  create: unimplemented("userService.create"),
  update: unimplemented("userService.update"),
  deactivate: unimplemented("userService.deactivate"),
  assignRoles: unimplemented("userService.assignRoles"),
};
