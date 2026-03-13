import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";

actor {
  type Event = {
    id : Nat;
    title : Text;
    date : Text;
    startTime : Text;
    endTime : Text;
    description : Text;
    color : Text;
  };

  let events = Map.empty<Nat, Event>();
  var nextId = 0;

  public shared ({ caller }) func createEvent(title : Text, date : Text, startTime : Text, endTime : Text, description : Text, color : Text) : async Nat {
    let id = nextId;
    let event : Event = {
      id;
      title;
      date;
      startTime;
      endTime;
      description;
      color;
    };
    events.add(id, event);
    nextId += 1;
    id;
  };

  public query ({ caller }) func getEvents() : async [Event] {
    events.values().toArray();
  };

  public query ({ caller }) func getEventsByDate(date : Text) : async [Event] {
    events.values().toArray().filter(
      func(event) {
        event.date == date;
      }
    );
  };

  public shared ({ caller }) func updateEvent(id : Nat, title : Text, date : Text, startTime : Text, endTime : Text, description : Text, color : Text) : async () {
    switch (events.get(id)) {
      case (null) { Runtime.trap("Event does not exist") };
      case (?_) {
        let updatedEvent : Event = {
          id;
          title;
          date;
          startTime;
          endTime;
          description;
          color;
        };
        events.add(id, updatedEvent);
      };
    };
  };

  public shared ({ caller }) func deleteEvent(id : Nat) : async () {
    switch (events.get(id)) {
      case (null) { Runtime.trap("Event does not exist") };
      case (?_) {
        events.remove(id);
      };
    };
  };
};
