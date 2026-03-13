import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Event } from "../backend.d";
import { useActor } from "./useActor";

export function useGetEvents() {
  const { actor, isFetching } = useActor();
  return useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetEventsByDate(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Event[]>({
    queryKey: ["events", "byDate", date],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEventsByDate(date);
    },
    enabled: !!actor && !isFetching && !!date,
  });
}

export function useCreateEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (event: {
      title: string;
      date: string;
      startTime: string;
      endTime: string;
      description: string;
      color: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createEvent(
        event.title,
        event.date,
        event.startTime,
        event.endTime,
        event.description,
        event.color,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useUpdateEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      title: string;
      date: string;
      startTime: string;
      endTime: string;
      description: string;
      color: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateEvent(
        params.id,
        params.title,
        params.date,
        params.startTime,
        params.endTime,
        params.description,
        params.color,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useDeleteEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteEvent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}
