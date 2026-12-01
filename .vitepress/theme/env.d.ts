declare module "*.css";
declare module "*.vue" {
  // eslint-disable-next-line oxlint/no-explicit-any
  const component: Record<string, any>;
  export default component;
}
declare module "*.png" {
  const src: string;
  export default src;
}
declare module "*.svg" {
  const src: string;
  export default src;
}
declare module "*?raw" {
  const text: string;
  export default text;
}
