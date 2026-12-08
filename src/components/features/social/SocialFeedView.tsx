'use client';

import {
  Eye,
  Heart,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  User,
} from 'lucide-react';

import { CreateSocialPostModal } from '@/components/modals/CreateSocialPostModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useFeedPage } from '@/hooks/pages/social/useFeedPage';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { PagedResponse, SocialPostResponse } from '@/types';

export interface SocialFeedViewProps {
  initialPosts?: PagedResponse<SocialPostResponse> | null;
}

/**
 * M31 — فید اجتماعی جامعه هم‌حریف (Thin View)
 */
export function SocialFeedView({ initialPosts }: SocialFeedViewProps) {
  const {
    currentUserId,
    page,
    setPage,
    totalPages,
    posts,
    isLoading,
    expandedPostId,
    comments,
    commentsLoading,
    commentText,
    setCommentText,
    commentPending,
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
    handleToggleLike,
    handleToggleComments,
    handleSubmitComment,
    handleDeletePost,
  } = useFeedPage(initialPosts);

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <Badge variant="purple">فید جامعه بازیکنان</Badge>
            <h1 className="mt-2 text-2xl font-extrabold text-hh-text">فید اجتماعی هم‌حریف</h1>
            <p className="mt-1 text-xs text-hh-muted">
              آپدیت مسابقه‌ها، جستجوی هم‌تیمی، کل‌کل‌های محترمانه و رویدادهای سالن‌ها.
            </p>
          </div>
          <Button onClick={openCreateModal} startIcon={<Plus className="h-4 w-4" />}>
            انتشار پست
          </Button>
        </Card>

        {isLoading ? (
          <CardListSkeleton />
        ) : posts.length === 0 ? (
          <EmptyState
            title="هنوز پستی منتشر نشده است"
            description="اولین نفری باشید که تجربه رقابت خود را در جامعه هم‌حریف به اشتراک می‌گذارد."
            actionLabel="انتشار اولین پست"
            onAction={openCreateModal}
          />
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => {
              const isExpanded = expandedPostId === post.id;
              const isAuthor = Boolean(currentUserId && currentUserId === post.authorId);

              return (
                <Card key={post.id} className="flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-hh-border bg-hh-raised text-hh-purple">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-hh-text">{post.authorName}</span>
                          {post.authorType === 'VENUE' ? (
                            <Badge variant="cyan">مجموعه رسمی</Badge>
                          ) : null}
                          {post.linkedDomainType !== 'NONE' ? (
                            <Badge variant="gold">{post.linkedDomainType}</Badge>
                          ) : null}
                        </div>
                        <span className="hh-tabular text-[11px] text-hh-muted">
                          {formatJalaliDateTime(post.createdAt)}
                        </span>
                      </div>
                    </div>

                    {isAuthor ? (
                      <button
                        type="button"
                        aria-label="حذف پست"
                        onClick={() => void handleDeletePost(post.id)}
                        className="rounded-lg p-1.5 text-hh-muted hover:bg-hh-red/10 hover:text-hh-red"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>

                  <p className="whitespace-pre-line text-sm leading-7 text-hh-text">
                    {post.content}
                  </p>

                  <div className="flex items-center justify-between border-t border-hh-border/70 pt-3 text-xs text-hh-muted">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => void handleToggleLike(post.id)}
                        className={`hh-tabular flex items-center gap-1.5 transition ${
                          post.isLikedByMe ? 'font-bold text-hh-pink' : 'hover:text-hh-text'
                        }`}
                      >
                        <Heart className="h-4 w-4" />
                        {toPersianDigits(post.likeCount)} پسند
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleComments(post.id)}
                        className="hh-tabular flex items-center gap-1.5 hover:text-hh-text"
                      >
                        <MessageSquare className="h-4 w-4" />
                        {toPersianDigits(post.commentCount)} دیدگاه
                      </button>
                    </div>

                    <span className="hh-tabular flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {toPersianDigits(post.viewCount)}
                    </span>
                  </div>

                  {isExpanded ? (
                    <div className="mt-1 flex flex-col gap-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3.5">
                      {commentsLoading ? (
                        <p className="text-xs text-hh-muted">در حال بارگذاری دیدگاه‌ها...</p>
                      ) : comments.length === 0 ? (
                        <p className="text-xs text-hh-muted">اولین دیدگاه را بنویسید.</p>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="rounded-lg border border-hh-border/60 bg-hh-surface px-3 py-2 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-hh-text">
                                  {comment.authorName}
                                </span>
                                <span className="hh-tabular text-[10px] text-hh-muted">
                                  {formatJalaliDateTime(comment.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-hh-muted">{comment.content}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <Input
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="دیدگاه خود را بنویسید..."
                          />
                        </div>
                        <Button
                          size="sm"
                          isLoading={commentPending}
                          disabled={!commentText.trim()}
                          onClick={() => void handleSubmitComment(post.id)}
                          startIcon={<Send className="h-3.5 w-3.5" />}
                        >
                          ارسال
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="flex items-center justify-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              صفحه قبل
            </Button>
            <span className="hh-tabular text-xs text-hh-muted">
              صفحه {toPersianDigits(page + 1)} از {toPersianDigits(totalPages)}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              صفحه بعد
            </Button>
          </div>
        ) : null}
      </div>

      <CreateSocialPostModal isOpen={isCreateModalOpen} onClose={closeCreateModal} />
    </PlayerShell>
  );
}
