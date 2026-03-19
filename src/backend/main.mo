import Text "mo:core/Text";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Debug "mo:core/Debug";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import OutCall "http-outcalls/outcall";

actor {
  let applications = Map.empty<Int, Application>();
  var nextApplicationId = 0;
  var webhookUrl = "";

  let adminPrincipal = "ejnwy-symui-fuke6-6qk6g-s4zmp-tsvzz-kh5ha-wj2hm-tsu75-ch534-qae";

  type Application = {
    name : Text;
    phone : Text;
    whatsapp : Text;
    status : Text;
    answer : Text;
    timestamp : Int;
  };

  public type ApplicationData = {
    name : Text;
    phone : Text;
    whatsapp : Text;
    status : Text;
    answer : Text;
    timestamp : Int;
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public query func isAdmin(caller : Principal) : async Bool {
    switch (caller.toText().compare(adminPrincipal)) {
      case (#equal) { true };
      case (_) { false };
    };
  };

  public shared ({ caller }) func submitApplication(name : Text, phone : Text, whatsapp : Text, status : Text, answer : Text) : async Bool {
    let timestamp = Time.now();
    let application = {
      name;
      phone;
      whatsapp;
      status;
      answer;
      timestamp;
    };

    applications.add(nextApplicationId, application);
    nextApplicationId += 1;

    if (webhookUrl != "") {
      Debug.print("Sending webhook to: " # webhookUrl);
      let jsonBody = "{
        \"name\": \"" # name # "\",
        \"phone\": \"" # phone # "\",
        \"whatsapp\": \"" # whatsapp # "\",
        \"status\": \"" # status # "\",
        \"answer\": \"" # answer # "\"
      }";

      let _ = await OutCall.httpPostRequest(webhookUrl, [], jsonBody, transform);
    };

    true;
  };

  public shared ({ caller }) func setWebhookUrl(url : Text) : async () {
    switch (caller.toText().compare(adminPrincipal)) {
      case (#equal) {
        webhookUrl := url;
      };
      case (_) {
        Runtime.trap("Unauthorized: Not an admin");
      };
    };
  };

  public shared ({ caller }) func getWebhookUrl() : async Text {
    switch (caller.toText().compare(adminPrincipal)) {
      case (#equal) { webhookUrl };
      case (_) { Runtime.trap("Unauthorized: Not an admin") };
    };
  };

  public query func getTotalApplications() : async Nat {
    applications.size();
  };

  public shared ({ caller }) func getApplications() : async [ApplicationData] {
    switch (caller.toText().compare(adminPrincipal)) {
      case (#equal) {
        applications.values().toArray().map(
          func(app) {
            {
              name = app.name;
              phone = app.phone;
              whatsapp = app.whatsapp;
              status = app.status;
              answer = app.answer;
              timestamp = app.timestamp;
            };
          }
        );
      };
      case (_) { Runtime.trap("Unauthorized: Not an admin") };
    };
  };
};
