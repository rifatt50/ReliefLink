"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  Chip,
  Label,
  ListBox,
  Select,
  Spinner,
} from "@heroui/react";
import {
  claimExchangePostAction,
  fulfillExchangePostAction,
} from "@/actions/exchange";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { EmptyState } from "@/components/states/EmptyState";
import {
  type ExchangePostItem,
  type PostStatus,
  type PostType,
  type UserRole,
} from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";

interface ExchangeBoardProps {
  posts: ExchangePostItem[];
  role: UserRole;
  callerOrgId: string | null;
}

const POST_STATUS_COLORS: Record<PostStatus, "accent" | "warning" | "success"> =
  {
    open: "accent",
    claimed: "warning",
    fulfilled: "success",
  };

export function ExchangeBoard({
  posts,
  role,
  callerOrgId,
}: ExchangeBoardProps) {
  const router = useRouter();
  const { locale, t, formatDigits } = useLanguage();
  const [typeFilter, setTypeFilter] = useState<"all" | PostType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | PostStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (typeFilter !== "all" && post.type !== typeFilter) return false;
      if (statusFilter !== "all" && post.status !== statusFilter) return false;
      return true;
    });
  }, [posts, statusFilter, typeFilter]);

  async function handleAction(postId: string, action: "claim" | "fulfill") {
    setBusyId(postId);
    setErrorMsg(null);
    try {
      const res =
        action === "claim"
          ? await claimExchangePostAction(postId)
          : await fulfillExchangePostAction(postId);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg(t.exchange.actionFailedMsg);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card variant="secondary">
        <Card.Content className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
          <Select
            fullWidth
            name="typeFilter"
            value={typeFilter}
            variant="primary"
            onChange={(key) => {
              if (key) setTypeFilter(String(key) as "all" | PostType);
            }}
          >
            <Label>{t.exchange.filterTypeLabel}</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                <ListBox.Item id="all" textValue="All posts">
                  {formatMessage(
                    t.exchange.allPostsFormat,
                    { count: posts.length },
                    locale,
                  )}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
                <ListBox.Item id="offer" textValue={t.exchange.offersOnly}>
                  {t.exchange.offersOnly}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
                <ListBox.Item id="request" textValue={t.exchange.requestsOnly}>
                  {t.exchange.requestsOnly}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              </ListBox>
            </Select.Popover>
          </Select>

          <Select
            fullWidth
            name="statusFilter"
            value={statusFilter}
            variant="primary"
            onChange={(key) => {
              if (key) setStatusFilter(String(key) as "all" | PostStatus);
            }}
          >
            <Label>{t.exchange.filterStatusLabel}</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                <ListBox.Item id="all" textValue={t.exchange.allStatuses}>
                  {t.exchange.allStatuses}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
                <ListBox.Item id="open" textValue={t.common.status.open}>
                  {t.common.status.open}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
                <ListBox.Item id="claimed" textValue={t.common.status.claimed}>
                  {t.common.status.claimed}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
                <ListBox.Item
                  id="fulfilled"
                  textValue={t.common.status.fulfilled}
                >
                  {t.common.status.fulfilled}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              </ListBox>
            </Select.Popover>
          </Select>

          <div className="text-xs text-muted lg:text-end">
            {formatMessage(
              t.exchange.showingPostsFormat,
              {
                shown: filteredPosts.length,
                total: posts.length,
              },
              locale,
            )}
          </div>
        </Card.Content>
      </Card>

      {errorMsg ? (
        <Alert status="danger" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{t.exchange.actionErrorTitle}</Alert.Title>
            <Alert.Description>{errorMsg}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      {filteredPosts.length === 0 ? (
        <EmptyState
          title={t.exchange.emptyTitle}
          description={t.exchange.emptyDesc}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const isOwner = Boolean(callerOrgId && post.orgId === callerOrgId);
            const canClaim =
              role === "coordinator" && post.status === "open" && !isOwner;
            const canFulfill =
              post.status === "claimed" &&
              (role === "admin" || (role === "coordinator" && isOwner));
            const isBusy = busyId === post.id;

            return (
              <Card key={post.id} variant="default">
                <Card.Header className="gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip
                        color={post.type === "offer" ? "accent" : "default"}
                        size="sm"
                        variant={post.type === "offer" ? "soft" : "secondary"}
                      >
                        <Chip.Label>
                          {post.type === "offer"
                            ? t.exchange.typeOffer
                            : t.exchange.typeRequest}
                        </Chip.Label>
                      </Chip>
                      <Chip
                        color={POST_STATUS_COLORS[post.status]}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>{t.common.status[post.status]}</Chip.Label>
                      </Chip>
                    </div>
                    <span className="text-xs text-muted">
                      {formatDigits(post.createdAt.slice(0, 10))}
                    </span>
                  </div>

                  <Card.Title className="text-base">
                    {formatMessage(
                      t.exchange.cardTitleFormat,
                      {
                        category: t.common.categories[post.itemCategory],
                        qty: post.quantity,
                      },
                      locale,
                    )}
                  </Card.Title>
                  <Card.Description className="text-xs">
                    {t.exchange.postedByLabel}{" "}
                    <strong className="text-foreground">{post.orgName}</strong>
                    {post.areaName
                      ? ` · ${post.areaName} (${post.district})`
                      : ` · ${t.exchange.anyDistrictSuffix}`}
                  </Card.Description>
                </Card.Header>

                {post.claimedByOrgName ? (
                  <Card.Content className="pt-0 text-xs text-muted">
                    {t.exchange.claimedByLabel}{" "}
                    <strong className="text-foreground">
                      {post.claimedByOrgName}
                    </strong>
                  </Card.Content>
                ) : null}

                {canClaim || canFulfill ? (
                  <Card.Footer className="flex-wrap gap-2 pt-0">
                    {canClaim ? (
                      <Button
                        className="w-full sm:w-auto"
                        isPending={isBusy}
                        size="sm"
                        variant="primary"
                        onPress={() => handleAction(post.id, "claim")}
                      >
                        {({ isPending }) => (
                          <>
                            {isPending ? (
                              <Spinner color="current" size="sm" />
                            ) : null}
                            {isPending
                              ? t.exchange.claimingBtn
                              : t.exchange.claimBtn}
                          </>
                        )}
                      </Button>
                    ) : null}

                    {canFulfill ? (
                      <Button
                        className="w-full sm:w-auto"
                        isPending={isBusy}
                        size="sm"
                        variant="secondary"
                        onPress={() => handleAction(post.id, "fulfill")}
                      >
                        {({ isPending }) => (
                          <>
                            {isPending ? (
                              <Spinner color="current" size="sm" />
                            ) : null}
                            {isPending
                              ? t.exchange.fulfillingBtn
                              : t.exchange.fulfillBtn}
                          </>
                        )}
                      </Button>
                    ) : null}
                  </Card.Footer>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
