/**
 * Public helper list shown on /qa/.
 * Add a volunteer here before or after launch. The profile link is built
 * from the forum address, so a new helper only needs a Discourse username.
 */
export type PublicHelper = {
  /** Discourse username, without the @. */
  username: string;
  /** Short public name shown beside the handle. */
  name: string;
};

export const PUBLIC_HELPERS: readonly PublicHelper[] = [
  {
    username: "qss_admin",
    name: "Quantum-Safe Switch admin",
  },
];
