import { createContext, useContext, type ComponentType } from "react";

// Default `target` for links rendered inside  the provider. Checklist items set
// it to "_blank" so their links open in a new tab. Outside a provider it is
// undefined and links render unchanged.
export const LinkTargetContext = createContext<string | undefined>(undefined);

type LinkProps = { href?: string; target?: string };

// Wrap a link component so it picks up the target from LinkTargetContext.
// Context is read where the link renders, unlike the MDX components map, which
// is resolved when the page's MDX elements are created.
export const withLinkTarget = <P extends LinkProps>(Link: ComponentType<P>) => {
  const LinkWithTarget = (props: P) => {
    const target = useContext(LinkTargetContext);
    // An explicit target on the link wins.
    if (!target || props.target) {
      return <Link {...props} />;
    }
    return <Link {...{ ...props, target }} />;
  };
  return LinkWithTarget;
};
