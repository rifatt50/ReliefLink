"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  Select,
  Spinner,
  TextField,
} from "@heroui/react";
import { createExchangePostAction } from "@/actions/exchange";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  ITEM_CATEGORIES,
  POST_TYPES,
  type AreaCoverageSummary,
  type ItemCategory,
  type PostType,
  type UserRole,
} from "@/lib/domain/types";
import { createExchangePostSchema } from "@/lib/validation/exchange";

interface PostFormProps {
  areas: AreaCoverageSummary[];
  role: UserRole;
  organizations?: Array<{ id: string; name: string }>;
}

export function PostForm({ areas, role, organizations = [] }: PostFormProps) {
  const router = useRouter();
  const { t } = useLanguage();

  const [type, setType] = useState<PostType>("offer");
  const [itemCategory, setItemCategory] = useState<ItemCategory>("water");
  const [quantity, setQuantity] = useState<string>("100");
  const [areaId, setAreaId] = useState<string>("");
  const [orgId, setOrgId] = useState<string>(organizations[0]?.id ?? "");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});

    const parsed = createExchangePostSchema.safeParse({
      type,
      itemCategory,
      quantity,
      areaId: areaId || null,
      orgId: role === "admin" ? orgId || undefined : undefined,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      setErrorMsg(
        parsed.error.issues[0]?.message ?? t.deliveries.checkFieldsError,
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createExchangePostAction(parsed.data);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSuccessMsg(
        type === "offer"
          ? t.exchange.offerPublishedMsg
          : t.exchange.requestPublishedMsg,
      );
      setQuantity("100");
      setAreaId("");
      router.refresh();
    } catch {
      setErrorMsg(t.exchange.unablePostError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card variant="default">
      <Card.Header>
        <Card.Title>{t.exchange.formTitle}</Card.Title>
        <Card.Description>{t.exchange.formDesc}</Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        {errorMsg ? (
          <Alert status="danger" className="rounded-xl">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{t.exchange.postErrorTitle}</Alert.Title>
              <Alert.Description>{errorMsg}</Alert.Description>
            </Alert.Content>
          </Alert>
        ) : null}

        {successMsg ? (
          <Alert status="success" className="rounded-xl">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{t.exchange.postSuccessTitle}</Alert.Title>
              <Alert.Description>{successMsg}</Alert.Description>
            </Alert.Content>
          </Alert>
        ) : null}

        <Form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              fullWidth
              isRequired
              name="type"
              value={type}
              variant="secondary"
              onChange={(key) => {
                if (key) setType(String(key) as PostType);
              }}
            >
              <Label>{t.exchange.postTypeLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {POST_TYPES.map((postType) => {
                    const label =
                      postType === "offer"
                        ? t.exchange.offerOption
                        : t.exchange.requestOption;
                    return (
                      <ListBox.Item
                        key={postType}
                        id={postType}
                        textValue={label}
                      >
                        {label}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    );
                  })}
                </ListBox>
              </Select.Popover>
            </Select>

            <Select
              fullWidth
              isRequired
              name="itemCategory"
              value={itemCategory}
              variant="secondary"
              onChange={(key) => {
                if (key) setItemCategory(String(key) as ItemCategory);
              }}
            >
              <Label>{t.exchange.categoryLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {ITEM_CATEGORIES.map((cat) => (
                    <ListBox.Item
                      key={cat}
                      id={cat}
                      textValue={t.common.categories[cat]}
                    >
                      {t.common.categories[cat]}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <TextField
              isRequired
              isInvalid={Boolean(fieldErrors.quantity)}
              name="quantity"
              type="number"
              value={quantity}
              variant="secondary"
              onChange={(val) => {
                setQuantity(val);
                setFieldErrors((prev) => ({ ...prev, quantity: "" }));
              }}
            >
              <Label>{t.exchange.quantityLabel}</Label>
              <Input min={1} placeholder="100" step={1} />
              {fieldErrors.quantity ? (
                <FieldError>{fieldErrors.quantity}</FieldError>
              ) : null}
            </TextField>

            <Select
              fullWidth
              name="areaId"
              placeholder={t.exchange.optionalAreaPlaceholder}
              value={areaId || "none"}
              variant="secondary"
              onChange={(key) => {
                const str = key ? String(key) : "";
                setAreaId(str === "none" ? "" : str);
              }}
            >
              <Label>{t.exchange.targetAreaLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item
                    id="none"
                    textValue={t.exchange.anyDistrictOption}
                  >
                    {t.exchange.anyDistrictOption}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  {areas.map((area) => (
                    <ListBox.Item
                      key={area.areaId}
                      id={area.areaId}
                      textValue={`${area.name} (${area.district})`}
                    >
                      {area.name} ({area.district})
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          </div>

          {role === "admin" ? (
            <Select
              fullWidth
              isRequired
              name="orgId"
              value={orgId || null}
              variant="secondary"
              onChange={(key) => setOrgId(key ? String(key) : "")}
            >
              <Label>{t.exchange.postingOrgLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {organizations.map((org) => (
                    <ListBox.Item key={org.id} id={org.id} textValue={org.name}>
                      {org.name}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          ) : null}

          <div>
            <Button
              className="w-full sm:w-auto"
              isPending={isSubmitting}
              type="submit"
              variant="primary"
            >
              {({ isPending }) => (
                <>
                  {isPending ? <Spinner color="current" size="sm" /> : null}
                  {isPending ? t.exchange.submittingBtn : t.exchange.submitBtn}
                </>
              )}
            </Button>
          </div>
        </Form>
      </Card.Content>
    </Card>
  );
}
