"use client";

import { CommentNode } from "@/schemas/comments";
import { useState } from "react";
import CommentItem from "./comment-item";

const MAX_NESTED = 3; //Niveles máximos identables.

export default function CommentTree({
  nodes,
  depth = 0,
  discussionId,
}: {
  nodes: CommentNode[];
  depth?: number;
  discussionId: string;
}) {
  return (
    <>
      {nodes.map((node) => (
        <TreeNode
          key={node.comment.id}
          node={node}
          depth={depth}
          discussionId={discussionId}
        />
      ))}
    </>
  );
}

function TreeNode({
  node,
  depth,
  discussionId,
}: {
  node: CommentNode;
  depth: number;
  discussionId: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={depth > 0 && depth <= MAX_NESTED ? "ml-20" : ""}>
      <CommentItem
        comment={node.comment}
        discussionId={discussionId}
        replyCount={node.children.length}
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />

      {!collapsed && (
          <CommentTree
            nodes={node.children}
            depth={depth + 1}
            discussionId={discussionId}
          />
      )}
    </div>
  );
}
