"use client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

type Expert = {
  id: string
  name: string
  specialty: string
  rating?: number
}

type ExpertSelectionModalProps = {
  isOpen?: boolean
  onClose?: () => void
  experts?: Expert[]
  onSelect?: (expertId: string) => void
}

const defaultExperts: Expert[] = [
  { id: "1", name: "مستشار قانوني أ", specialty: "مدني", rating: 4.8 },
  { id: "2", name: "مستشار قانوني ب", specialty: "تجاري", rating: 4.6 },
  { id: "3", name: "مستشار قانوني ج", specialty: "جنائي", rating: 4.7 },
]

export function ExpertSelectionModal({
  isOpen = false,
  onClose = () => {},
  experts = defaultExperts,
  onSelect,
}: ExpertSelectionModalProps) {
  const descriptionId = "expert-selection-description"

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={descriptionId}>
        <DialogHeader>
          <DialogTitle>اختر خبيراً</DialogTitle>
          <DialogDescription id={descriptionId}>
            اختر خبيراً مناسباً للتواصل والحصول على استشارة متقدمة.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {experts.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                onSelect?.(ex.id)
                onClose()
              }}
              className="w-full text-right border rounded-lg p-3 hover:bg-accent transition-colors"
            >
              <div className="font-medium">{ex.name}</div>
              <div className="text-sm text-muted-foreground">{ex.specialty}</div>
              {typeof ex.rating === "number" && (
                <div className="mt-1">
                  <Badge variant="secondary">التقييم: {ex.rating.toFixed(1)}</Badge>
                </div>
              )}
            </button>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            إغلاق
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
