import { faker } from "@faker-js/faker";
import encrypt from "./secure.js";

function createRandomUser() {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const email = faker.internet.email({ firstName, lastName });
  const password = faker.person.password();

  return {
    _id: faker.string.uuid(),
    email,
    firstName,
    lastName,
    password: encrypt(password),
  };
}

const user = createRandomUser();
