"use client";

import { Fragment, useId } from "react";
import { Checkbox } from "./checkbox";
import { CheckboxTree } from "./checkbox-tree";
import { Label } from "./label";

interface TreeNode {
  id: string;
  label: string;
  defaultChecked?: boolean;
  children?: TreeNode[];
}

const initialTree: TreeNode = {
  children: [
    { defaultChecked: true, id: "2", label: "Mountains" },
    {
      children: [
        { id: "4", label: "Niagara Falls" },
        { defaultChecked: true, id: "5", label: "Angel Falls" },
      ],
      id: "3",
      label: "Waterfalls",
    },
    { id: "6", label: "Grand Canyon" },
  ],
  id: "1",
  label: "Natural Wonders",
};

export default function Component({ tree = initialTree }: { tree?: TreeNode }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <CheckboxTree
        renderNode={({ node, isChecked, onCheckedChange, children }) => (
          <Fragment key={`${id}-${node.id}`}>
            <div className="flex min-h-11 items-center gap-2">
              <Checkbox
                className="relative size-5 before:absolute before:-inset-3 before:content-['']"
                checked={isChecked}
                id={`${id}-${node.id}`}
                onCheckedChange={onCheckedChange}
              />
              <Label className="flex min-h-11 flex-1 items-center" htmlFor={`${id}-${node.id}`}>{node.label}</Label>
            </div>
            {children && <div className="ms-6 space-y-2">{children}</div>}
          </Fragment>
        )}
        tree={tree}
      />
    </div>
  );
}
