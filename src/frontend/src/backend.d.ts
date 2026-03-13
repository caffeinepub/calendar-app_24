import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Event {
    id: bigint;
    startTime: string;
    title: string;
    endTime: string;
    date: string;
    color: string;
    description: string;
}
export interface backendInterface {
    createEvent(title: string, date: string, startTime: string, endTime: string, description: string, color: string): Promise<bigint>;
    deleteEvent(id: bigint): Promise<void>;
    getEvents(): Promise<Array<Event>>;
    getEventsByDate(date: string): Promise<Array<Event>>;
    updateEvent(id: bigint, title: string, date: string, startTime: string, endTime: string, description: string, color: string): Promise<void>;
}
