import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { authErrorMessage, isDemoEmail } from "../src/lib/auth-errors";
import { colourOf, familiesOf, hslOf } from "../src/lib/colours";
import { ago, profileHref } from "../src/lib/community";
import imageLoader from "../src/lib/image-loader";
import { availabilityLabel, sizeLabel, taka, typeLabel } from "../src/lib/listing";

describe("colour families", () => {
  it("name the main families of a palette, biggest first", () => {
    const palette = [
      { hex: "#3F5F8F", share: 0.5 },
      { hex: "#A63A2B", share: 0.3 },
      { hex: "#5E7D4A", share: 0.04 },
    ];
    assert.deepEqual(familiesOf(palette), ["blue", "red"]);
  });

  it("call a mostly grey or black and white palette ink and paper", () => {
    assert.deepEqual(familiesOf([{ hex: "#808080", share: 0.9 }, { hex: "#A63A2B", share: 0.1 }]), ["ink"]);
  });

  it("return nothing without a palette", () => {
    assert.deepEqual(familiesOf(null), []);
  });

  it("read hue, saturation and lightness", () => {
    assert.deepEqual(hslOf("#ff0000"), { hue: 0, sat: 1, light: 0.5 });
    assert.equal(hslOf("#808080").sat, 0);
    assert.equal(colourOf("teal")?.label, "Teal");
    assert.equal(colourOf("plaid"), null);
  });
});

describe("images", () => {
  const art = "https://aksan000.github.io/khayal-media/art/abc123.webp";

  it("use the 640 px copy on small screens", () => {
    assert.equal(imageLoader({ src: art, width: 384 }), "https://aksan000.github.io/khayal-media/art/sm/abc123.webp?w=384");
  });

  it("use the full image on large screens", () => {
    assert.equal(imageLoader({ src: art, width: 1200 }), `${art}?w=1200`);
  });

  it("leave other images alone", () => {
    assert.equal(imageLoader({ src: "https://i.ibb.co/x.jpg?v=2", width: 384 }), "https://i.ibb.co/x.jpg?v=2&w=384");
  });
});

describe("works", () => {
  it("show price, size and kind", () => {
    assert.equal(taka(185000), "৳1,85,000");
    assert.equal(sizeLabel({ widthCm: 40, heightCm: 50, depthCm: null }), "40 × 50 cm");
    assert.equal(sizeLabel({ widthCm: 40, heightCm: 50, depthCm: 3 }), "40 × 50 × 3 cm");
    assert.equal(typeLabel({ kind: "print", editionSize: 25 }), "Fine-art print, edition of 25");
    assert.equal(typeLabel({ kind: "original" }), "One original");
  });

  it("say how many prints are left, and when a work has found a home", () => {
    assert.equal(availabilityLabel({ kind: "print", editionSize: 25, stock: 10 }), "10 of 25 left");
    assert.equal(availabilityLabel({ kind: "print", editionSize: 25, stock: 2 }), "Only 2 left");
    assert.equal(availabilityLabel({ kind: "print", editionSize: 25, stock: 0, status: "sold" }), "Edition collected");
    assert.equal(availabilityLabel({ kind: "original", status: "sold" }), "Collected");
    assert.equal(availabilityLabel({ kind: "original" }), "Available");
  });
});

describe("community", () => {
  const ago_ = (seconds: number) => ago(new Date(Date.now() - seconds * 1000).toISOString());

  it("says how long ago something was posted", () => {
    assert.equal(ago_(10), "just now");
    assert.equal(ago_(5 * 60), "5 min ago");
    assert.equal(ago_(2 * 3600), "2 hours ago");
    assert.equal(ago_(3 * 86400), "3 days ago");
  });

  it("links studios and people to their own pages", () => {
    assert.equal(profileHref({ id: "s1", type: "studio" }), "/artists/s1");
    assert.equal(profileHref({ id: "p1" }), "/people/p1");
  });
});

describe("sign-in messages", () => {
  it("explain known errors in plain words", () => {
    assert.equal(authErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD" }, "x"), "Email or password is incorrect");
    assert.equal(authErrorMessage({ message: "Server busy" }, "x"), "Server busy");
    assert.equal(authErrorMessage({}, "Something went wrong"), "Something went wrong");
  });

  it("recognise the shared demo accounts", () => {
    assert.ok(isDemoEmail("demo.nadia@khayal.art"));
    assert.ok(!isDemoEmail("someone@example.com"));
    assert.ok(!isDemoEmail(null));
  });
});
