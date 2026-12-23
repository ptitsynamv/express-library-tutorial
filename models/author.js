import mongoose from "mongoose";

const Schema = mongoose.Schema;

const AuthorSchema = new Schema({
  first_name: { type: String, required: true, maxLength: 100 },
  family_name: { type: String, required: true, maxLength: 100 },
  date_of_birth: { type: Date },
  date_of_death: { type: Date },
});

AuthorSchema.virtual("name").get(function () {
  let fullname = "";
  if (this.first_name && this.family_name) {
    fullname = `${this.family_name}, ${this.first_name}`;
  }

  return fullname;
});

AuthorSchema.virtual("url").get(function () {
  return `/catalog/author/${this._id}`;
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

AuthorSchema.virtual("date_of_birth_formatted").get(function () {
  return this.date_of_birth ? dateFormatter.format(this.date_of_birth) : "";
});

AuthorSchema.virtual("date_of_death_formatted").get(function () {
  return this.date_of_death ? dateFormatter.format(this.date_of_death) : "";
});

AuthorSchema.virtual("date_of_birth_yyyy_mm_dd").get(function () {
  return this.date_of_birth ? this.date_of_birth.toISOString().slice(0, 10) : "";
});

AuthorSchema.virtual("date_of_death_yyyy_mm_dd").get(function () {
  return this.date_of_death ? this.date_of_death.toISOString().slice(0, 10) : "";
});

AuthorSchema.virtual("lifespan").get(function () {
  if (!this.date_of_birth && !this.date_of_death) {
    return "";
  }
  return `${this.date_of_birth_formatted} - ${this.date_of_death_formatted}`;
});

export default mongoose.model("Author", AuthorSchema);
