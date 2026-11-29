import { useState } from "react";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Save, SquarePen, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ControllerRenderProps, FieldPath, FieldValues } from "react-hook-form";

export default function InputEditable<T extends FieldValues>({
  field,
  resetField,
  isSubmitting,
  isSubmitSuccessful,
  ...props
}: {
  field: ControllerRenderProps<T, FieldPath<T>>;
  resetField: () => void;
  isSubmitting: boolean;
  isSubmitSuccessful: boolean;
} & Omit<React.ComponentProps<"input">, "name">) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const settledSuccess = isSubmitSuccessful && !isSubmitting;
  const [handledSuccess, setHandledSuccess] = useState(settledSuccess);

  if (settledSuccess !== handledSuccess) {
    setHandledSuccess(settledSuccess);
    if (settledSuccess) setIsEditing(false);
  }

  return (
    <ButtonGroup className="w-full">
      <InputGroup>
        <InputGroupInput
          {...field}
          {...props}
          onClick={() => setIsEditing(true)}
          //readOnly={!isEditing}
          //disabled={!isEditing}
        />
        <InputGroupAddon align="inline-end">
          {isEditing ? (
            <InputGroupButton
              type="button"
              size="icon-xs"
              onClick={() => {
                resetField();
                setIsEditing(false);
              }}
              aria-label="Undo changes"
            >
              <Undo2 />
            </InputGroupButton>
          ) : (
            <InputGroupButton
              type="button"
              size="icon-xs"
              onClick={() => setIsEditing(true)}
              aria-label="Edit field"
            >
              <SquarePen />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>
      {isEditing && (
        <Button
          type="submit"
          //form={formId}
          disabled={isSubmitting}
          variant="outline"
        >
          {isSubmitting ? <Spinner /> : <Save />}
        </Button>
      )}
    </ButtonGroup>
  );
}
