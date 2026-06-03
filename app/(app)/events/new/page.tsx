import { EventForm } from "@/components/events/EventForm";

export default function CreateUniversityEventPage() {
  return (
    <EventForm
      eventType="university"
      title="Create University Event"
      subtitle="Publish or draft an official Woxsen alumni event"
      backHref="/admin/events"
    />
  );
}
