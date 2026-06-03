import { EventForm } from "@/components/events/EventForm";

export default function CreateCommunityEventPage() {
  return (
    <EventForm
      eventType="community"
      title="Create Community Event"
      subtitle="Host a gathering for the Woxsen alumni community"
      backHref="/events"
    />
  );
}
