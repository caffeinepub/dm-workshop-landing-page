import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApplicationData } from "../backend.d";
import { useActor } from "./useActor";

export function useSubmitApplication() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      phone,
      whatsapp,
      status,
      answer,
    }: {
      name: string;
      phone: string;
      whatsapp: string;
      status: string;
      answer: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitApplication(name, phone, whatsapp, status, answer);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["total"] });
    },
  });
}

export function useGetApplications() {
  const { actor, isFetching } = useActor();
  return useQuery<ApplicationData[]>({
    queryKey: ["applications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getApplications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTotalApplications() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["total"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getTotalApplications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetWebhookUrl() {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ["webhookUrl"],
    queryFn: async () => {
      if (!actor) return "";
      return actor.getWebhookUrl();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetWebhookUrl() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (url: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.setWebhookUrl(url);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhookUrl"] });
    },
  });
}
