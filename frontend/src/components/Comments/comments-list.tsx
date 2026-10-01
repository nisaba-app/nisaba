import CreateCommentForm from "@/app/(app)/discussions/[discussionId]/create-comment-form";
import { Comment } from "@/types";

const indent = ["ml-0", "ml-0", "ml-40", "ml-80"];
const max_depth = indent.length -1;

function computeDepths(comments: Comment[]) {
    const byId = new Map(comments.map((c) => [c.id, c]));
    const depths = new Map<string, number>();

    function getDepth(c: Comment): number {
        const catched = depths.get(c.id);
        if(catched !== undefined)
            return catched;

        const parent = c.parentId? byId.get(c.parentId) : undefined;
        const depth = parent ? getDepth(parent) + 1 : 0;

        depths.set(c.id, depth);
        return depth;
    }

    comments.forEach(getDepth);
    return depths;
}

export default function CommentList({ comments, discussionId }: Props) {
    const depths = computeDepths(comments);

    return (
        <>
        {comments.map((c) => {
            const level = Math.min(depths.get(c.id) ?? 0, max_depth);
            return (
                <div key={c.id} className={indent[level]}>
                    <p>{c.content}</p>
                    <CreateCommentForm discussionId={discussionId} parentId={c.id} />
                </div>
            );
        })}
        </>
    )
}