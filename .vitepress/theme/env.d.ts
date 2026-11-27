declare module "*.css";
declare module "*.vue" {
  // eslint-disable-next-line oxlint/no-explicit-any
  const component: Record<string, any>;
  export default component;
}
