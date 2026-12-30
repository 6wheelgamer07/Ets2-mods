// node_modules/jose/dist/webapi/lib/buffer_utils.js
var encoder = new TextEncoder;
var decoder = new TextDecoder;
var strictDecoder = new TextDecoder("utf-8", { fatal: true });
var UINT32_RANGE = 2 ** 32;
function concat(...buffers) {
  const size = buffers.reduce((acc, { length }) => acc + length, 0), buf = new Uint8Array(size);
  let i = 0;
  for (const buffer of buffers)
    buf.set(buffer, i), i += buffer.length;
  return buf;
}
var NON_ASCII = /[^\x00-\x7f]/;
function encode(string) {
  if (typeof string == "string" && string.length >= 128) {
    if (NON_ASCII.test(string))
      throw new TypeError("non-ASCII string encountered in encode()");
    return encoder.encode(string);
  }
  const bytes = new Uint8Array(string.length);
  for (let i = 0;i < string.length; i++) {
    const code = string.charCodeAt(i);
    if (code > 127)
      throw new TypeError("non-ASCII string encountered in encode()");
    bytes[i] = code;
  }
  return bytes;
}
function decodeBase64(encoded, url = false) {
  if (Uint8Array.fromBase64)
    return Uint8Array.fromBase64(encoded, { alphabet: url ? "base64url" : "base64" });
  if (url) {
    if (encoded.includes("+") || encoded.includes("/"))
      throw new TypeError("Invalid base64url");
    encoded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  }
  const binary = atob(encoded), bytes = new Uint8Array(binary.length);
  for (let i = 0;i < binary.length; i++)
    bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// node_modules/jose/dist/webapi/util/errors.js
class JOSEError extends Error {
  static code = "ERR_JOSE_GENERIC";
  code = "ERR_JOSE_GENERIC";
  constructor(message, options) {
    super(message, options), this.name = this.constructor.name, Error.captureStackTrace?.(this, this.constructor);
  }
}

class JWTClaimValidationFailed extends JOSEError {
  static code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
  code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
  claim;
  reason;
  payload;
  constructor(message, payload, claim = "unspecified", reason = "unspecified") {
    super(message, { cause: { claim, reason, payload } }), this.claim = claim, this.reason = reason, this.payload = payload;
  }
}

class JWTExpired extends JOSEError {
  static code = "ERR_JWT_EXPIRED";
  code = "ERR_JWT_EXPIRED";
  claim;
  reason;
  payload;
  constructor(message, payload, claim = "unspecified", reason = "unspecified") {
    super(message, { cause: { claim, reason, payload } }), this.claim = claim, this.reason = reason, this.payload = payload;
  }
}

class JOSEAlgNotAllowed extends JOSEError {
  static code = "ERR_JOSE_ALG_NOT_ALLOWED";
  code = "ERR_JOSE_ALG_NOT_ALLOWED";
}

class JOSENotSupported extends JOSEError {
  static code = "ERR_JOSE_NOT_SUPPORTED";
  code = "ERR_JOSE_NOT_SUPPORTED";
}
class JWSInvalid extends JOSEError {
  static code = "ERR_JWS_INVALID";
  code = "ERR_JWS_INVALID";
}

class JWTInvalid extends JOSEError {
  static code = "ERR_JWT_INVALID";
  code = "ERR_JWT_INVALID";
}
class JWKSInvalid extends JOSEError {
  static code = "ERR_JWKS_INVALID";
  code = "ERR_JWKS_INVALID";
}

class JWKSNoMatchingKey extends JOSEError {
  static code = "ERR_JWKS_NO_MATCHING_KEY";
  code = "ERR_JWKS_NO_MATCHING_KEY";
  constructor(message = "no applicable key found in the JSON Web Key Set", options) {
    super(message, options);
  }
}

class JWKSMultipleMatchingKeys extends JOSEError {
  [Symbol.asyncIterator] = async function* () {};
  static code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
  code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
  constructor(message = "multiple matching keys found in the JSON Web Key Set", options) {
    super(message, options);
  }
}

class JWKSTimeout extends JOSEError {
  static code = "ERR_JWKS_TIMEOUT";
  code = "ERR_JWKS_TIMEOUT";
  constructor(message = "request timed out", options) {
    super(message, options);
  }
}

class JWSSignatureVerificationFailed extends JOSEError {
  static code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
  code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
  constructor(message = "signature verification failed", options) {
    super(message, options);
  }
}

// node_modules/jose/dist/webapi/util/base64url.js
var invalid = "The input to be decoded is not correctly encoded.";
function decode(input) {
  try {
    return decodeBase64(typeof input == "string" ? input : decoder.decode(input), true);
  } catch (cause) {
    throw new TypeError(invalid, { cause });
  }
}

// node_modules/jose/dist/webapi/lib/validate.js
function isObject(input) {
  if (typeof input != "object" || input === null || Object.prototype.toString.call(input) !== "[object Object]")
    return false;
  const prototype = Object.getPrototypeOf(input);
  return prototype === null || Object.getPrototypeOf(prototype) === null;
}
function isJwkSet(input) {
  return isObject(input) && Array.isArray(input.keys) && Array.from(input.keys).every(isObject);
}
function isDisjoint(...headers) {
  const parameters = /* @__PURE__ */ new Set;
  for (const header of headers)
    if (header)
      for (const parameter of Object.keys(header)) {
        if (parameters.has(parameter))
          return false;
        parameters.add(parameter);
      }
  return true;
}
function decodeBase64url(value, label, ErrorClass) {
  try {
    return decode(value);
  } catch (cause) {
    throw new ErrorClass(`Failed to base64url decode the ${label}`, { cause });
  }
}
function encodeAsciiMember(value, label, ErrorClass) {
  try {
    return encode(value);
  } catch (cause) {
    throw new ErrorClass(`The ${label} is not a valid base64url string`, { cause });
  }
}
function parseJoseHeader(encodedProtectedHeader, ErrorClass, message) {
  let parsed;
  try {
    parsed = JSON.parse(strictDecoder.decode(decode(encodedProtectedHeader)));
  } catch (cause) {
    throw new ErrorClass(message, { cause });
  }
  if (!isObject(parsed))
    throw new ErrorClass(message);
  return parsed;
}
var JWS_RECOGNIZED = { __proto__: null, b64: true };
function validateAlgorithms(option, algorithms) {
  if (algorithms !== undefined && (!Array.isArray(algorithms) || algorithms.some((s) => typeof s != "string")))
    throw new TypeError(`"${option}" option must be an array of strings`);
  return algorithms === undefined ? undefined : new Set(algorithms);
}
function validateCrit(Err, recognizedDefault, recognizedOption, protectedHeader, joseHeader) {
  if (joseHeader.crit !== undefined && protectedHeader?.crit === undefined)
    throw new Err('"crit" (Critical) Header Parameter MUST be integrity protected');
  if (!protectedHeader || protectedHeader.crit === undefined)
    return [];
  if (!Array.isArray(protectedHeader.crit) || protectedHeader.crit.length === 0 || protectedHeader.crit.some((input) => typeof input != "string" || input.length === 0))
    throw new Err('"crit" (Critical) Header Parameter MUST be an array of non-empty strings when present');
  const recognized = recognizedOption === undefined ? recognizedDefault : { __proto__: null, ...recognizedOption, ...recognizedDefault };
  for (const parameter of protectedHeader.crit) {
    if (!(parameter in recognized))
      throw new JOSENotSupported(`Extension Header Parameter "${parameter}" is not recognized`);
    if (!Object.hasOwn(joseHeader, parameter) || joseHeader[parameter] === undefined)
      throw new Err(`Extension Header Parameter "${parameter}" is missing`);
    if (recognized[parameter] && (!Object.hasOwn(protectedHeader, parameter) || protectedHeader[parameter] === undefined))
      throw new Err(`Extension Header Parameter "${parameter}" MUST be integrity protected`);
  }
  return protectedHeader.crit;
}
function validateB64(protectedHeader, extensions) {
  if (extensions.includes("b64")) {
    const b64 = protectedHeader.b64;
    if (typeof b64 != "boolean")
      throw new JWSInvalid('The "b64" (base64url-encode payload) Header Parameter must be a boolean');
    return b64;
  }
  return true;
}

// node_modules/jose/dist/webapi/lib/key.js
var tag = (key) => key[Symbol.toStringTag];
var jwkMatchesOp = (entry, key, usage) => {
  const { alg } = entry;
  if (key.use !== undefined) {
    const expected = usage === "sign" || usage === "verify" ? "sig" : "enc";
    if (key.use !== expected)
      throw new TypeError(`Invalid key for this operation, its "use" must be "${expected}" when present`);
  }
  if (key.kty === "AKP" && key.alg === undefined)
    throw new TypeError('missing "alg" (Algorithm) Parameter value');
  if (key.alg !== undefined && key.alg !== alg)
    throw new TypeError(`Invalid key for this operation, its "alg" must be "${alg}" when present`);
  if (Array.isArray(key.key_ops)) {
    const expectedKeyOp = usage === "encrypt" || usage === "decrypt" ? entry.ops?.[usage === "encrypt" ? 0 : 1] : usage;
    if (expectedKeyOp && !key.key_ops.includes(expectedKeyOp))
      throw new TypeError(`Invalid key for this operation, its "key_ops" must include "${expectedKeyOp}" when present`);
  }
};
async function prepareKey(entry, key, usage) {
  const { alg, secret } = entry, requiresPrivateKey = usage === "decrypt" || usage === "sign";
  if (secret && key instanceof Uint8Array)
    return key;
  let normalized, keyObject;
  if (isObject(key)) {
    if (normalized = normalizeJwk(key), typeof normalized.kty != "string")
      throw invalidKeyType(alg, key, secret);
    if (!(secret ? normalized.kty === "oct" && typeof normalized.k == "string" : normalized.kty !== "oct" && (requiresPrivateKey ? normalized.kty === "AKP" && typeof normalized.priv == "string" || typeof normalized.d == "string" : normalized.d === undefined && normalized.priv === undefined)))
      throw new TypeError(secret ? 'JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present' : `JSON Web Key for this operation must be a ${requiresPrivateKey ? "private" : "public"} JWK`);
    if (jwkMatchesOp(entry, normalized, usage), normalized.kty === "oct")
      return decode(normalized.k);
    if (!Object.isFrozen(key)) {
      const { key_ops } = key;
      Array.isArray(key_ops) && Object.freeze(key_ops), Object.freeze(key);
    }
  } else {
    if (!isKeyLike(key))
      throw invalidKeyType(alg, key, secret);
    const expectedType = secret ? "secret" : requiresPrivateKey ? "private" : "public";
    if (key.type !== expectedType && (secret || ["secret", "public", "private"].includes(key.type)))
      throw new TypeError(`${tag(key)} instances must be of type "${expectedType}" for the ${alg} algorithm`);
    if (isCryptoKey(key))
      return key;
    if (keyObject = key, keyObject.type === "secret")
      return keyObject.export();
  }
  cache ||= /* @__PURE__ */ new WeakMap;
  const cacheKey = key;
  let cached = cache.get(cacheKey);
  if (cached?.[alg])
    return cached[alg];
  if (cached || cache.set(cacheKey, cached = {}), keyObject && typeof keyObject.toCryptoKey == "function") {
    const isPublic = keyObject.type === "public", crv = nist[keyObject.asymmetricKeyDetails?.namedCurve], params = entry.resolve?.({ crv, asymmetricKeyType: keyObject.asymmetricKeyType }) ?? entry.subtle;
    return cached[alg] = keyObject.toCryptoKey(params, isPublic, entry.usages[isPublic ? 0 : 1]);
  }
  return normalized ??= keyObject.export({ format: "jwk" }), normalized.alg = alg, cached[alg] = await jwkToKey(entry, normalized);
}
var cache;
var nist = {
  __proto__: null,
  prime256v1: "P-256",
  secp384r1: "P-384",
  secp521r1: "P-521"
};
var isCryptoKey = (key) => {
  if (key?.[Symbol.toStringTag] === "CryptoKey")
    return true;
  try {
    return key instanceof CryptoKey;
  } catch {
    return false;
  }
};
var isKeyObject = (key) => key?.[Symbol.toStringTag] === "KeyObject";
var isKeyLike = (key) => isCryptoKey(key) || isKeyObject(key);
function message(msg, actual, ...types) {
  if (types.length > 2) {
    const last = types.pop();
    msg += `one of type ${types.join(", ")}, or ${last}.`;
  } else
    types.length === 2 ? msg += `one of type ${types[0]} or ${types[1]}.` : msg += `of type ${types[0]}.`;
  return actual == null ? msg += ` Received ${actual}` : typeof actual == "function" && actual.name ? msg += ` Received function ${actual.name}` : typeof actual == "object" && actual != null && actual.constructor?.name && (msg += ` Received an instance of ${actual.constructor.name}`), msg;
}
function invalidKeyType(alg, actual, secret) {
  const types = ["CryptoKey", "KeyObject", "JSON Web Key"];
  return secret && types.push("Uint8Array"), new TypeError(message(`Key for the ${alg} algorithm must be `, actual, ...types));
}
var unusable = (name, prop = "algorithm.name") => new TypeError(`CryptoKey does not support this operation, its ${prop} must be ${name}`);
function checkUsage(key, usage) {
  if (usage && !key.usages.includes(usage))
    throw new TypeError(`CryptoKey does not support this operation, its usages must include ${usage}.`);
}
function checkModulusLength(alg, key) {
  const { modulusLength } = key.algorithm;
  if (typeof modulusLength != "number" || modulusLength < 2048)
    throw new TypeError(`${alg} requires key modulusLength to be 2048 bits or larger`);
}
function checkCryptoKey(key, expected, usage) {
  const algorithm = key.algorithm;
  if (algorithm.name !== expected.name)
    throw unusable(expected.name);
  if (expected.hash && algorithm.hash?.name !== expected.hash)
    throw unusable(expected.hash, "algorithm.hash");
  if (expected.namedCurve && algorithm.namedCurve !== expected.namedCurve)
    throw unusable(expected.namedCurve, "algorithm.namedCurve");
  if (expected.length !== undefined && algorithm.length !== expected.length)
    throw unusable(expected.length, "algorithm.length");
  checkUsage(key, usage);
}
function snapshotJwk(jwk) {
  return { __proto__: null, ...jwk };
}
function normalizeJwk(jwk) {
  const normalized = snapshotJwk(jwk);
  if (normalized.ext !== undefined && typeof normalized.ext != "boolean")
    throw new TypeError('"ext" (Extractable) Parameter must be a boolean');
  if (normalized.key_ops !== undefined) {
    const value = normalized.key_ops, keyOps = Array.isArray(value) ? [...value] : undefined;
    if (!keyOps || keyOps.some((operation) => typeof operation != "string") || new Set(keyOps).size !== keyOps.length)
      throw new TypeError('"key_ops" (Key Operations) Parameter must be an array of unique strings');
    normalized.key_ops = keyOps;
  }
  return normalized;
}
async function jwkToKey(entry, jwk, extractable) {
  if (!entry.kty.includes(jwk.kty))
    throw new JOSENotSupported('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');
  const algorithm = entry.resolve?.({ kty: jwk.kty, crv: jwk.crv }) ?? entry.subtle, isPrivate = !!(jwk.d || jwk.priv), keyData = { ...jwk, ext: extractable ?? jwk.ext };
  return keyData.kty !== "AKP" && delete keyData.alg, delete keyData.use, crypto.subtle.importKey("jwk", keyData, algorithm, keyData.ext ?? !isPrivate, jwk.key_ops ?? entry.usages[isPrivate ? 1 : 0]);
}
async function rawKey(key, expected, usage, extractable = false) {
  return key instanceof Uint8Array && (key = await crypto.subtle.importKey("raw", key, expected, extractable, [usage])), checkCryptoKey(key, expected, usage), key;
}

// node_modules/jose/dist/webapi/lib/key_descriptor.js
function table(entries) {
  const out = { __proto__: null };
  for (const alg in entries)
    out[alg] = { ...entries[alg], alg };
  return out;
}

// node_modules/jose/dist/webapi/lib/jws_algorithms.js
var sig = [["verify"], ["sign"]];
function hmac(bits) {
  const subtle = { name: "HMAC", hash: `SHA-${bits}` };
  return { kty: ["oct"], secret: true, subtle, signing: subtle, usages: sig };
}
function rsa(bits, saltLength) {
  const subtle = { name: saltLength ? "RSA-PSS" : "RSASSA-PKCS1-v1_5", hash: `SHA-${bits}` };
  return {
    kty: ["RSA"],
    subtle,
    signing: saltLength ? { ...subtle, saltLength } : subtle,
    usages: sig,
    minRsaBits: 2048
  };
}
function ecdsa(crv, bits) {
  return {
    kty: ["EC"],
    crv,
    rawKeyFormats: ["raw"],
    subtle: { name: "ECDSA", namedCurve: crv },
    signing: { name: "ECDSA", hash: `SHA-${bits}` },
    usages: sig
  };
}
function eddsa() {
  const subtle = { name: "Ed25519" };
  return {
    kty: ["OKP"],
    crv: "Ed25519",
    rawKeyFormats: ["raw"],
    subtle,
    signing: subtle,
    usages: sig
  };
}
function mldsa(parameterSet) {
  const subtle = { name: `ML-DSA-${parameterSet}` };
  return {
    kty: ["AKP"],
    rawKeyFormats: ["raw-public", "raw-seed"],
    subtle,
    signing: subtle,
    usages: sig
  };
}
var JWS = table({
  HS256: hmac(256),
  HS384: hmac(384),
  HS512: hmac(512),
  RS256: rsa(256),
  RS384: rsa(384),
  RS512: rsa(512),
  PS256: rsa(256, 32),
  PS384: rsa(384, 48),
  PS512: rsa(512, 64),
  ES256: ecdsa("P-256", 256),
  ES384: ecdsa("P-384", 384),
  ES512: ecdsa("P-521", 512),
  EdDSA: eddsa(),
  Ed25519: eddsa(),
  "ML-DSA-44": mldsa(44),
  "ML-DSA-65": mldsa(65),
  "ML-DSA-87": mldsa(87)
});
function jwsAlgorithm(alg) {
  const entry = typeof alg == "string" ? JWS[alg] : undefined;
  if (!entry)
    throw new JOSENotSupported(`alg ${alg} is not supported either by JOSE or your javascript runtime`);
  return entry;
}

// node_modules/jose/dist/webapi/lib/jws_verify.js
function prepareVerify(options) {
  return [options && validateAlgorithms("algorithms", options.algorithms), options?.crit];
}
function parseProtectedHeader(encodedProtectedHeader) {
  return encodedProtectedHeader === undefined ? {} : parseJoseHeader(encodedProtectedHeader, JWSInvalid, "JWS Protected Header is invalid");
}
function encodeCompactUnencodedPayload(payload) {
  try {
    return encode(payload);
  } catch (cause) {
    throw new JWSInvalid("JWS Compact Serialization payload must use only ASCII characters", {
      cause
    });
  }
}
async function verifySignature(jws, shared, key, encodeUnencodedPayload, parsedProtected) {
  const { protected: encodedProtectedHeader, header, payload: inputPayload } = jws, protectedHeader = parsedProtected ?? parseProtectedHeader(encodedProtectedHeader);
  if (!isDisjoint(protectedHeader, header))
    throw new JWSInvalid("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
  const joseHeader = { ...protectedHeader, ...header }, b64 = validateB64(protectedHeader, validateCrit(JWSInvalid, JWS_RECOGNIZED, shared[1], protectedHeader, joseHeader)), { alg } = joseHeader;
  if (typeof alg != "string" || !alg)
    throw new JWSInvalid('JWS "alg" (Algorithm) Header Parameter missing or invalid');
  if (shared[0] && !shared[0].has(alg))
    throw new JOSEAlgNotAllowed('"alg" (Algorithm) Header Parameter value not allowed');
  if (b64) {
    if (typeof inputPayload != "string")
      throw new JWSInvalid("JWS Payload must be a string");
  } else if (typeof inputPayload != "string" && !(inputPayload instanceof Uint8Array))
    throw new JWSInvalid("JWS Payload must be a string or an Uint8Array instance");
  const signingPayload = b64 || typeof inputPayload != "string" ? inputPayload : encodeUnencodedPayload(inputPayload);
  let resolvedKey = false;
  typeof key == "function" && (key = await key(structuredClone(protectedHeader), structuredClone(jws)), resolvedKey = true);
  const entry = jwsAlgorithm(alg), signingInput = concat(encodedProtectedHeader !== undefined ? encode(encodedProtectedHeader) : new Uint8Array, encode("."), typeof signingPayload == "string" ? shared[2] ??= encodeAsciiMember(signingPayload, "payload", JWSInvalid) : signingPayload), signature = decodeBase64url(jws.signature, "signature", JWSInvalid), verificationKey = await prepareKey(entry, key, "verify"), cryptoKey = await rawKey(verificationKey, entry.subtle, "verify");
  entry.minRsaBits && checkModulusLength(entry.alg, cryptoKey);
  let verified = false;
  try {
    verified = await crypto.subtle.verify(entry.signing, cryptoKey, signature, signingInput);
  } catch (cause) {
    throw new JWSSignatureVerificationFailed(undefined, { cause });
  }
  if (!verified)
    throw new JWSSignatureVerificationFailed;
  const result = { payload: typeof signingPayload == "string" ? decodeBase64url(signingPayload, "payload", JWSInvalid) : signingPayload };
  return encodedProtectedHeader !== undefined && (result.protectedHeader = protectedHeader), header !== undefined && (result.unprotectedHeader = header), resolvedKey ? [{ ...result, key: verificationKey }, b64] : [result, b64];
}
async function verifyCompact(jws, shared, key) {
  if (jws instanceof Uint8Array && (jws = decoder.decode(jws)), typeof jws != "string")
    throw new JWSInvalid("Compact JWS must be a string or Uint8Array");
  const { 0: protectedHeader, 1: payload, 2: signature, length } = jws.split(".");
  if (length !== 3)
    throw new JWSInvalid("Invalid Compact JWS");
  return verifySignature({ payload, protected: protectedHeader, signature }, shared, key, encodeCompactUnencodedPayload);
}

// node_modules/jose/dist/webapi/lib/jwt_claims_set.js
var epoch = (date) => Math.floor(date.getTime() / 1000);
var multipliers = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
  w: 604800,
  y: 31557600
};
var REGEX = /^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i;
var checkFailed = "check_failed";
function invalidDuration() {
  throw new TypeError("Invalid time period format");
}
function secs(str) {
  typeof str != "string" && invalidDuration();
  const matched = REGEX.exec(str);
  (!matched || matched[4] && matched[1]) && invalidDuration();
  const value = parseFloat(matched[2]), durationSeconds = Math.round(value * multipliers[matched[3][0].toLowerCase()]);
  return Number.isFinite(durationSeconds) || invalidDuration(), matched[1] === "-" || matched[4]?.toLowerCase() === "ago" ? -durationSeconds : durationSeconds;
}
function validateInput(label, input) {
  if (!Number.isFinite(input))
    throw new TypeError(`Invalid ${label} input`);
  return input;
}
var normalizeTyp = (value) => {
  const normalized = value.toLowerCase();
  return value.includes("/") ? normalized : `application/${normalized}`;
};
var checkAudiencePresence = (audPayload, audOption) => {
  if (typeof audOption == "string")
    audOption = [audOption];
  else if (!Array.isArray(audOption))
    return false;
  return typeof audPayload == "string" ? audOption.includes(audPayload) : Array.isArray(audPayload) ? audOption.some((aud) => typeof aud == "string" && audPayload.includes(aud)) : false;
};
function validateNumericDate(claimsSet, claim, required = false) {
  const value = claimsSet[claim];
  if (!(value === undefined && !required)) {
    if (typeof value != "number")
      throw new JWTClaimValidationFailed(`"${claim}" claim must be a number`, claimsSet, claim, "invalid");
    return value;
  }
}
function unexpectedClaim(claimsSet, claim) {
  throw new JWTClaimValidationFailed(`unexpected "${claim}" claim value`, claimsSet, claim, checkFailed);
}
function validateClaimsSet(protectedHeader, claimsSetBytes, options = {}) {
  let claimsSet;
  try {
    claimsSet = JSON.parse(strictDecoder.decode(claimsSetBytes));
  } catch (cause) {
    throw new JWTInvalid("JWT Claims Set must be a top-level JSON object", { cause });
  }
  if (!isObject(claimsSet))
    throw new JWTInvalid("JWT Claims Set must be a top-level JSON object");
  const { typ } = options;
  if (typ !== undefined && (typeof protectedHeader.typ != "string" || normalizeTyp(protectedHeader.typ) !== normalizeTyp(typ)))
    throw new JWTClaimValidationFailed('unexpected "typ" JWT header value', claimsSet, "typ", checkFailed);
  const { requiredClaims = [], issuer, subject, audience, maxTokenAge } = options, presenceCheck = [...requiredClaims];
  maxTokenAge !== undefined && presenceCheck.push("iat"), audience !== undefined && presenceCheck.push("aud"), subject !== undefined && presenceCheck.push("sub"), issuer !== undefined && presenceCheck.push("iss");
  for (const claim of new Set(presenceCheck.reverse()))
    if (!Object.hasOwn(claimsSet, claim))
      throw new JWTClaimValidationFailed(`missing required "${claim}" claim`, claimsSet, claim, "missing");
  issuer !== undefined && !(Array.isArray(issuer) ? issuer : [issuer]).includes(claimsSet.iss) && unexpectedClaim(claimsSet, "iss"), subject !== undefined && claimsSet.sub !== subject && unexpectedClaim(claimsSet, "sub"), audience !== undefined && !checkAudiencePresence(claimsSet.aud, audience) && unexpectedClaim(claimsSet, "aud");
  const { clockTolerance } = options;
  let tolerance = 0;
  if (typeof clockTolerance == "string")
    tolerance = secs(clockTolerance);
  else if (clockTolerance !== undefined) {
    if (typeof clockTolerance != "number")
      throw new TypeError("Invalid clockTolerance option type");
    tolerance = clockTolerance;
  }
  if (validateInput("clockTolerance option", tolerance), tolerance < 0)
    throw new TypeError("Invalid clockTolerance option input");
  const { currentDate } = options, now = validateInput("currentDate option", epoch(currentDate === undefined ? /* @__PURE__ */ new Date : currentDate)), iat = validateNumericDate(claimsSet, "iat", maxTokenAge !== undefined), nbf = validateNumericDate(claimsSet, "nbf");
  if (nbf !== undefined && nbf > now + tolerance)
    throw new JWTClaimValidationFailed('"nbf" claim timestamp check failed', claimsSet, "nbf", checkFailed);
  const exp = validateNumericDate(claimsSet, "exp");
  if (exp !== undefined && exp <= now - tolerance)
    throw new JWTExpired('"exp" claim timestamp check failed', claimsSet, "exp", checkFailed);
  if (maxTokenAge !== undefined) {
    const age = now - iat, max = validateInput("maxTokenAge option", typeof maxTokenAge == "number" ? maxTokenAge : secs(maxTokenAge));
    if (max < 0)
      throw new TypeError("Invalid maxTokenAge option input");
    if (age - tolerance > max)
      throw new JWTExpired('"iat" claim timestamp check failed (too far in the past)', claimsSet, "iat", checkFailed);
    if (age < -tolerance)
      throw new JWTClaimValidationFailed('"iat" claim timestamp check failed (it should be in the past)', claimsSet, "iat", checkFailed);
  }
  return claimsSet;
}

// node_modules/jose/dist/webapi/jwt/verify.js
async function jwtVerify(jwt, key, options) {
  const [verified, b64] = await verifyCompact(jwt, prepareVerify(options), key);
  if (!b64)
    throw new JWTInvalid("JWTs MUST NOT use unencoded payload");
  const payload = validateClaimsSet(verified.protectedHeader, verified.payload, options);
  return { ...verified, payload };
}

// node_modules/jose/dist/webapi/jwks/local.js
function isUsableJWK(jwk, entry, alg, kid) {
  const { kty, key_ops: keyOps, ext, kid: jwkKid, alg: jwkAlg, use, crv } = jwk;
  return (ext === undefined || typeof ext == "boolean") && (keyOps === undefined || Array.isArray(keyOps) && keyOps.every((operation, index) => typeof operation == "string" && keyOps.indexOf(operation) === index) && keyOps.includes("verify")) && entry.kty.includes(kty) && (kid === undefined || typeof kid == "string" && kid === jwkKid) && (jwkAlg === undefined ? kty !== "AKP" : alg === jwkAlg) && (use === undefined || use === "sig") && (!entry.crv || crv === entry.crv);
}
async function importWithAlgCache(cache, jwk, entry) {
  const cached = cache.get(jwk) || cache.set(jwk, {}).get(jwk), { alg } = entry;
  if (cached[alg] === undefined) {
    const pending = jwkToKey(entry, jwk, true).then((key) => {
      if (key.type !== "public")
        throw new JWKSInvalid("JSON Web Key Set members must be public keys");
      return cached[alg] = key, key;
    }).catch((error) => {
      throw cached[alg] === pending && delete cached[alg], error;
    });
    cached[alg] = pending;
  }
  return cached[alg];
}
function createLocalJWKSet(jwks) {
  let snapshot;
  try {
    snapshot = structuredClone(jwks);
  } catch (cause) {
    throw new JWKSInvalid("JSON Web Key Set malformed", { cause });
  }
  if (!isJwkSet(snapshot))
    throw new JWKSInvalid("JSON Web Key Set malformed");
  const metadata = snapshot.keys.map((jwk) => {
    const normalized = snapshotJwk(jwk);
    return Array.isArray(normalized.key_ops) && (normalized.key_ops = [...normalized.key_ops]), normalized;
  }), cached = /* @__PURE__ */ new WeakMap;
  return Object.defineProperty(async (protectedHeader, token) => {
    const { alg, kid } = { ...protectedHeader, ...token?.header }, entry = typeof alg == "string" ? JWS[alg] : undefined;
    if (!entry || entry.secret)
      throw new JOSENotSupported('Unsupported "alg" value for a JSON Web Key Set');
    const candidates = snapshot.keys.filter((_, index) => isUsableJWK(metadata[index], entry, alg, kid)), { 0: jwk, length } = candidates;
    if (!length)
      throw new JWKSNoMatchingKey;
    if (length !== 1) {
      const error = new JWKSMultipleMatchingKeys;
      throw error[Symbol.asyncIterator] = async function* () {
        for (const jwk2 of candidates)
          try {
            yield await importWithAlgCache(cached, jwk2, entry);
          } catch {}
      }, error;
    }
    return importWithAlgCache(cached, jwk, entry);
  }, "jwks", {
    value: () => structuredClone(snapshot)
  });
}

// node_modules/jose/dist/webapi/jwks/remote.js
function isCloudflareWorkers() {
  return typeof WebSocketPair < "u" || typeof navigator < "u" && navigator.userAgent === "Cloudflare-Workers" || typeof EdgeRuntime < "u" && EdgeRuntime === "vercel";
}
var USER_AGENT;
(typeof navigator > "u" || !navigator.userAgent?.startsWith?.("Mozilla/5.0 ")) && (USER_AGENT = "jose/v6.3.1");
var customFetch = /* @__PURE__ */ Symbol();
async function fetchJwks(url, headers, signal, fetchImpl = fetch) {
  const response = await fetchImpl(url, {
    method: "GET",
    signal,
    redirect: "manual",
    headers
  }).catch((err) => {
    throw err.name === "TimeoutError" ? new JWKSTimeout(undefined, { cause: err }) : err;
  });
  if (response.status !== 200)
    throw new JOSEError("Expected 200 OK from the JSON Web Key Set HTTP response");
  try {
    return await response.json();
  } catch (cause) {
    throw signal.aborted ? new JWKSTimeout(undefined, { cause }) : new JOSEError("Failed to parse the JSON Web Key Set HTTP response as JSON", { cause });
  }
}
var jwksCache = /* @__PURE__ */ Symbol();
function isFreshFor(timestamp, duration) {
  return Number.isFinite(timestamp) && Date.now() < timestamp + duration;
}
function validateDuration(value, fallback, option) {
  if (Number.isNaN(value))
    throw new TypeError(`"${option}" option must not be NaN`);
  if (typeof value == "number" && value < 0)
    throw new TypeError(`"${option}" option must not be negative`);
  return typeof value == "number" ? value : fallback;
}
function createRemoteJWKSet(url, options) {
  if (!(url instanceof URL))
    throw new TypeError("url must be an instance of URL");
  const href = new URL(url.href).href, opts = options ?? {}, timeoutOption = opts.timeoutDuration;
  if (typeof timeoutOption == "number" && (!Number.isInteger(timeoutOption) || timeoutOption < 0))
    throw new TypeError('"timeoutDuration" option must be a non-negative integer');
  const timeoutDuration = typeof timeoutOption == "number" ? timeoutOption : 5000, cooldownDuration = validateDuration(opts.cooldownDuration, 30000, "cooldownDuration"), cacheMaxAge = validateDuration(opts.cacheMaxAge, 600000, "cacheMaxAge"), headers = new Headers(opts.headers);
  USER_AGENT && !headers.has("User-Agent") && headers.set("User-Agent", USER_AGENT), headers.has("accept") || headers.set("accept", "application/json, application/jwk-set+json");
  const fetchImpl = opts[customFetch], cache = opts[jwksCache];
  let jwksTimestamp, pendingFetch, reloadSequence = 0, appliedSequence = 0, local;
  if (cache && typeof cache == "object") {
    const { uat, jwks } = cache;
    isFreshFor(uat, cacheMaxAge) && isJwkSet(jwks) && (jwksTimestamp = uat, local = createLocalJWKSet(jwks));
  }
  const reload = async () => {
    if (pendingFetch && isCloudflareWorkers() && (pendingFetch = undefined), !pendingFetch) {
      const sequence = ++reloadSequence, current = pendingFetch = fetchJwks(href, headers, AbortSignal.timeout(timeoutDuration), fetchImpl).then((json) => {
        const next = createLocalJWKSet(json);
        if (sequence <= appliedSequence)
          return;
        local = next;
        const updatedAt = Date.now();
        cache && (cache.uat = updatedAt, cache.jwks = json), jwksTimestamp = updatedAt, appliedSequence = sequence;
      }).finally(() => {
        pendingFetch === current && (pendingFetch = undefined);
      });
    }
    await pendingFetch;
  };
  return Object.defineProperties(async (protectedHeader, token) => {
    (!local || !isFreshFor(jwksTimestamp, cacheMaxAge)) && await reload();
    try {
      return await local(protectedHeader, token);
    } catch (err) {
      if (err instanceof JWKSNoMatchingKey && !isFreshFor(jwksTimestamp, cooldownDuration))
        return await reload(), local(protectedHeader, token);
      throw err;
    }
  }, {
    coolingDown: {
      get: () => isFreshFor(jwksTimestamp, cooldownDuration),
      enumerable: true
    },
    fresh: {
      get: () => isFreshFor(jwksTimestamp, cacheMaxAge),
      enumerable: true
    },
    reload: {
      value: reload,
      enumerable: true
    },
    reloading: {
      get: () => !!pendingFetch,
      enumerable: true
    },
    jwks: {
      value: () => local?.jwks(),
      enumerable: true
    }
  });
}

// node_modules/@freebuff/auth/dist/index.js
var DEFAULT_ISSUER = "https://freebuff.com/oidc";
var AUTH_ROUTE_PREFIX = "/auth/freebuff";
var TRANSACTION_TTL = 600;
var SESSION_COOKIE_TTL = 30 * 86400;
var REFRESH_SKEW_SECONDS = 30;
var MAX_COOKIE_LENGTH = 4000;
var FETCH_TIMEOUT_MS = 8000;
var LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
var ALL_SCOPES = ["openid", "email", "profile"];
var PROMPTS = new Set(["login", "consent", "select_account"]);
var NO_STORE = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff"
};
function checkedUrl(value, allowLoopback, what) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${what} must be an absolute URL.`);
  }
  const loopbackHttp = allowLoopback && LOOPBACK.has(url.hostname) && url.protocol === "http:";
  if (url.protocol !== "https:" && !loopbackHttp || url.username || url.password || url.search || url.hash) {
    throw new Error(`${what} must be an https URL without credentials, query or fragment (http is allowed only for localhost with allowInsecureLocalhost).`);
  }
  return url;
}
function base64url(bytes) {
  let binary = "";
  for (const byte of bytes)
    binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function randomToken() {
  return base64url(crypto.getRandomValues(new Uint8Array(32)));
}
async function pkceChallenge(verifier) {
  const bytes = new TextEncoder().encode(verifier);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)));
}
function isSameOriginRequest(request, origin) {
  const header = request.headers.get("origin");
  if (header && header !== "null")
    return header === origin;
  return request.headers.get("sec-fetch-site") === "same-origin";
}
function timingSafeEqual(left, right) {
  if (left.length !== right.length)
    return false;
  let diff = 0;
  for (let i = 0;i < left.length; i++)
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}
function readCookie(header, name) {
  const values = (header ?? "").split(";").map((part) => part.trim()).filter((part) => part.startsWith(`${name}=`));
  if (values.length !== 1)
    return null;
  const value = values[0].slice(name.length + 1);
  return value && value.length <= MAX_COOKIE_LENGTH ? value : null;
}
function safeReturnTo(value) {
  if (!value || value.length > 2048 || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) {
    return "/";
  }
  const base = "https://return-to.invalid";
  let url;
  try {
    url = new URL(value, base);
  } catch {
    return "/";
  }
  if (url.origin !== base || url.pathname === AUTH_ROUTE_PREFIX || url.pathname.startsWith(`${AUTH_ROUTE_PREFIX}/`)) {
    return "/";
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
function userFrom(claims, scopes) {
  if (typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 255)
    return null;
  const user = { sub: claims.sub };
  if (scopes.includes("email")) {
    if (typeof claims.email === "string" && claims.email.length <= 320)
      user.email = claims.email;
    if (typeof claims.email_verified === "boolean")
      user.email_verified = claims.email_verified;
  }
  if (scopes.includes("profile")) {
    if (typeof claims.name === "string" && claims.name.length <= 200)
      user.name = claims.name;
    if (typeof claims.picture === "string" && claims.picture.startsWith("https://") && claims.picture.length <= 1024) {
      user.picture = claims.picture;
    }
  }
  return user;
}
function json(body, status = 200, cookies = []) {
  const headers = new Headers({ ...NO_STORE, "Content-Type": "application/json; charset=utf-8" });
  for (const cookie of cookies)
    headers.append("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}
function redirect(location, cookies = []) {
  const headers = new Headers({ ...NO_STORE, Location: location });
  for (const cookie of cookies)
    headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}
function problem(status, message, cookies = []) {
  const headers = new Headers({ ...NO_STORE, "Content-Type": "text/plain; charset=utf-8" });
  for (const cookie of cookies)
    headers.append("Set-Cookie", cookie);
  return new Response(message, { status, headers });
}
async function readJson(response) {
  const text = await response.text();
  if (text.length > 65536)
    throw new Error("Freebuff response too large");
  const value = JSON.parse(text);
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Unexpected Freebuff response");
  return value;
}
function createFreebuffAuth(options) {
  const allowLoopback = options.allowInsecureLocalhost === true;
  const issuer = (options.issuer ?? DEFAULT_ISSUER).replace(/\/$/, "");
  const issuerUrl = checkedUrl(issuer, allowLoopback, "issuer");
  const base = checkedUrl(options.baseUrl, allowLoopback, "baseUrl");
  if (base.pathname !== "/")
    throw new Error("baseUrl must be an origin, without a path.");
  const origin = base.origin;
  const clientId = options.clientId;
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(clientId ?? "")) {
    throw new Error("clientId is missing or malformed; use the ID from Freebuff provisioning.");
  }
  const scopes = ALL_SCOPES.filter((scope) => scope === "openid" || (options.scopes ?? ALL_SCOPES).includes(scope));
  const now = options.now ?? Date.now;
  const fetcher = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const secure = base.protocol === "https:";
  const cookiePrefix = secure ? "__Host-" : "";
  const sessionCookie = `${cookiePrefix}freebuff_session`;
  const transactionCookie = (state) => `${cookiePrefix}freebuff_txn-${state.slice(0, 16)}`;
  const callbackUrl = `${origin}${AUTH_ROUTE_PREFIX}/callback`;
  const setCookie = (name, value, maxAge) => `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
  const clearCookie = (name) => setCookie(name, "", 0);
  const sessionCookieFor = (session) => {
    const value = `v1~${session.accessToken}~${session.refreshToken}`;
    if (value.length > MAX_COOKIE_LENGTH)
      throw new Error("Freebuff session is too large for a cookie");
    return setCookie(sessionCookie, value, SESSION_COOKIE_TTL);
  };
  async function freebuffFetch(input, init = {}) {
    const response = await fetcher(input, {
      ...init,
      redirect: "manual",
      credentials: "omit",
      signal: init.signal ?? AbortSignal.timeout(FETCH_TIMEOUT_MS)
    });
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      throw new Error("Freebuff endpoint returned a redirect");
    }
    return response;
  }
  let discovery;
  function endpoints() {
    discovery ??= (async () => {
      const response = await freebuffFetch(`${issuer}/.well-known/openid-configuration`, {
        headers: { accept: "application/json" }
      });
      if (!response.ok)
        throw new Error(`Freebuff discovery failed: ${response.status}`);
      const document = await readJson(response);
      if (document.issuer !== issuer)
        throw new Error("Freebuff discovery named a different issuer");
      const endpoint = (name, required = true) => {
        const value = document[name];
        if (typeof value !== "string") {
          if (required)
            throw new Error(`Freebuff discovery is missing ${name}`);
          return null;
        }
        const url = checkedUrl(value, allowLoopback, name);
        if (url.origin !== issuerUrl.origin)
          throw new Error(`Freebuff ${name} left the issuer origin`);
        return url.href;
      };
      return {
        authorization: endpoint("authorization_endpoint"),
        token: endpoint("token_endpoint"),
        revocation: endpoint("revocation_endpoint", false),
        keys: createRemoteJWKSet(new URL(endpoint("jwks_uri")), {
          [customFetch]: (url, init) => freebuffFetch(url, init),
          timeoutDuration: FETCH_TIMEOUT_MS
        })
      };
    })().catch((error) => {
      discovery = undefined;
      throw error;
    });
    return discovery;
  }
  function readSession(request) {
    const value = readCookie(request.headers.get("cookie"), sessionCookie);
    const match = value ? /^v1~([A-Za-z0-9._-]+)~(fbrt_[A-Za-z0-9_-]+)$/.exec(value) : null;
    return match ? { accessToken: match[1], refreshToken: match[2] } : null;
  }
  async function verifyAccessToken(token) {
    try {
      const { payload } = await jwtVerify(token, (await endpoints()).keys, {
        issuer,
        audience: clientId,
        algorithms: ["RS256"],
        typ: "at+jwt",
        requiredClaims: ["sub", "exp", "iat", "client_id"],
        clockTolerance: 5,
        currentDate: new Date(now())
      });
      if (payload.client_id !== clientId)
        return null;
      const user = userFrom(payload, scopes);
      if (!user)
        return null;
      if (payload.exp <= Math.floor(now() / 1000) + REFRESH_SKEW_SECONDS)
        return "expired";
      return { user, expiresAt: payload.exp };
    } catch (error) {
      return error instanceof JWTExpired ? "expired" : null;
    }
  }
  async function refresh(refreshToken) {
    let response;
    try {
      response = await freebuffFetch((await endpoints()).token, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
        body: new URLSearchParams({ grant_type: "refresh_token", client_id: clientId, refresh_token: refreshToken })
      });
    } catch {
      return "unavailable";
    }
    const body = await readJson(response).catch(() => null);
    if (!response.ok) {
      return body?.error === "invalid_grant" || body?.error === "invalid_client" ? "invalid" : "unavailable";
    }
    if (typeof body?.access_token !== "string" || typeof body.refresh_token !== "string")
      return "unavailable";
    const verified = await verifyAccessToken(body.access_token);
    if (!verified || verified === "expired")
      return "unavailable";
    return { accessToken: body.access_token, refreshToken: body.refresh_token, user: verified.user };
  }
  async function authenticate(request) {
    const session = readSession(request);
    if (!session)
      return { user: null, cookies: [] };
    const verified = await verifyAccessToken(session.accessToken);
    if (verified && verified !== "expired")
      return { user: verified.user, cookies: [] };
    if (verified === null) {
      return { user: null, cookies: [] };
    }
    const refreshed = await refresh(session.refreshToken);
    if (refreshed === "invalid")
      return { user: null, cookies: [clearCookie(sessionCookie)] };
    if (refreshed === "unavailable")
      return { user: null, cookies: [] };
    return { user: refreshed.user, cookies: [sessionCookieFor(refreshed)] };
  }
  const contexts = new WeakMap;
  async function getUser(request) {
    const context = contexts.get(request);
    if (context) {
      context.result ??= authenticate(request);
      return (await context.result).user;
    }
    const session = readSession(request);
    if (!session)
      return null;
    const verified = await verifyAccessToken(session.accessToken);
    return verified && verified !== "expired" ? verified.user : null;
  }
  async function signIn(url) {
    let authorization;
    try {
      authorization = (await endpoints()).authorization;
    } catch {
      return problem(503, "Sign in with Freebuff is temporarily unavailable. Please try again.");
    }
    const state = randomToken();
    const nonce = randomToken();
    const verifier = randomToken();
    const target = new URL(authorization);
    target.search = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: callbackUrl,
      scope: scopes.join(" "),
      state,
      nonce,
      code_challenge: await pkceChallenge(verifier),
      code_challenge_method: "S256"
    }).toString();
    const prompt = url.searchParams.get("prompt");
    if (prompt && PROMPTS.has(prompt))
      target.searchParams.set("prompt", prompt);
    const transaction = base64url(new TextEncoder().encode(JSON.stringify({ s: state, n: nonce, v: verifier, r: safeReturnTo(url.searchParams.get("returnTo")) })));
    return redirect(target.href, [setCookie(transactionCookie(state), transaction, TRANSACTION_TTL)]);
  }
  function readTransaction(request, state) {
    const raw = readCookie(request.headers.get("cookie"), transactionCookie(state));
    if (!raw)
      return null;
    try {
      const padded = raw.replace(/-/g, "+").replace(/_/g, "/");
      const decoded = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))));
      if (typeof decoded.s !== "string" || typeof decoded.n !== "string" || typeof decoded.v !== "string" || !timingSafeEqual(decoded.s, state)) {
        return null;
      }
      return { nonce: decoded.n, verifier: decoded.v, returnTo: safeReturnTo(typeof decoded.r === "string" ? decoded.r : "/") };
    } catch {
      return null;
    }
  }
  async function callback(request, url) {
    const params = url.searchParams;
    const state = params.get("state") ?? "";
    if (!/^[A-Za-z0-9_-]{43}$/.test(state) || [...params.keys()].some((key) => params.getAll(key).length > 1)) {
      return problem(400, "This sign-in link is invalid. Please sign in again.");
    }
    const transaction = readTransaction(request, state);
    const clearTransaction = clearCookie(transactionCookie(state));
    if (!transaction) {
      return problem(400, "This sign-in expired or was started in another browser. Please sign in again.", [clearTransaction]);
    }
    if (params.get("iss") !== issuer) {
      return problem(400, "Sign-in response came from an unexpected issuer.", [clearTransaction]);
    }
    const error = params.get("error");
    if (error) {
      if (error === "access_denied")
        return redirect(transaction.returnTo, [clearTransaction]);
      return problem(400, "Sign in with Freebuff did not complete. Please try again.", [clearTransaction]);
    }
    const code = params.get("code");
    if (!code || code.length > 512) {
      return problem(400, "This sign-in link is invalid. Please sign in again.", [clearTransaction]);
    }
    try {
      const { token, keys } = await endpoints();
      const response = await freebuffFetch(token, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id: clientId,
          code,
          redirect_uri: callbackUrl,
          code_verifier: transaction.verifier
        })
      });
      const tokens = await readJson(response);
      if (!response.ok || typeof tokens.id_token !== "string" || typeof tokens.access_token !== "string" || typeof tokens.refresh_token !== "string") {
        throw new Error("token exchange failed");
      }
      const { payload } = await jwtVerify(tokens.id_token, keys, {
        issuer,
        audience: clientId,
        algorithms: ["RS256"],
        requiredClaims: ["sub", "exp", "iat", "nonce"],
        maxTokenAge: TRANSACTION_TTL,
        clockTolerance: 5,
        currentDate: new Date(now())
      });
      if (typeof payload.nonce !== "string" || !timingSafeEqual(payload.nonce, transaction.nonce) || payload.azp !== undefined && payload.azp !== clientId) {
        throw new Error("ID token is not bound to this sign-in");
      }
      const access = await verifyAccessToken(tokens.access_token);
      if (!access || access === "expired" || access.user.sub !== payload.sub) {
        throw new Error("access token does not match the ID token");
      }
      return redirect(transaction.returnTo, [
        sessionCookieFor({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token }),
        clearTransaction
      ]);
    } catch {
      return problem(400, "Sign in with Freebuff could not be completed. Please try again.", [clearTransaction]);
    }
  }
  async function signOut(request, url) {
    if (!isSameOriginRequest(request, origin)) {
      return problem(403, "Sign-out must be submitted from this site.");
    }
    const session = readSession(request);
    if (session) {
      try {
        const { revocation } = await endpoints();
        if (revocation) {
          await freebuffFetch(revocation, {
            method: "POST",
            headers: { "content-type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ client_id: clientId, token: session.refreshToken, token_type_hint: "refresh_token" })
          });
        }
      } catch {}
    }
    let returnTo = url.searchParams.get("returnTo");
    const type = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
    if (!returnTo && type === "application/x-www-form-urlencoded") {
      const text = await request.text().catch(() => "");
      if (text.length <= 4096)
        returnTo = new URLSearchParams(text).get("returnTo");
    }
    return redirect(safeReturnTo(returnTo), [clearCookie(sessionCookie)]);
  }
  async function handle(request) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith(`${AUTH_ROUTE_PREFIX}/`))
      return null;
    const route = url.pathname.slice(AUTH_ROUTE_PREFIX.length);
    const method = request.method;
    switch (route) {
      case "/signin":
        return method === "GET" ? signIn(url) : problem(405, "Use GET.");
      case "/callback":
        return method === "GET" ? callback(request, url) : problem(405, "Use GET.");
      case "/signout":
        return method === "POST" ? signOut(request, url) : problem(405, "Use POST.");
      case "/session": {
        if (method !== "GET")
          return problem(405, "Use GET.");
        const { user, cookies } = await authenticate(request);
        return json({ user }, 200, cookies);
      }
      default:
        return null;
    }
  }
  function wrap(handler) {
    return async (request, ...rest) => {
      const own = await handle(request);
      if (own)
        return own;
      const context = {};
      contexts.set(request, context);
      const response = await handler(request, ...rest);
      const cookies = context.result ? (await context.result).cookies : [];
      if (cookies.length === 0 || response.status === 101)
        return response;
      const headers = new Headers(response.headers);
      for (const cookie of cookies)
        headers.append("Set-Cookie", cookie);
      headers.set("Cache-Control", "private, no-store");
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    };
  }
  return { issuer, clientId, handle, authenticate, getUser, wrap };
}

// worker.src.js
var CATEGORIES = {
  "Bussid Buses": "bussid",
  "Bussid Trucks": "bussid",
  "ETS2 Mods": "ets2"
};
var OWNER_CLAIM_CODE = "6W-7B5E-MUKA";
var SECOND_ADMIN_CODE = "6W-4X9P-2K7T";
var MAX_COVER_BYTES = 5 * 1024 * 1024;
var COVER_KEY_RE = /^covers\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
var COVER_URL_RE = /^\/api\/cover\/covers\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
var MAX_VIDEO_BYTES = 50 * 1024 * 1024;
var VIDEO_KEY_RE = /^videos\/[0-9a-f-]{36}\.(mp4|webm|mov)$/i;
var MOD_ID_RE = /^[a-z0-9-]{3,80}$/;
var SITE_THEMES = ["neon", "cyber", "lava", "green", "adhu", "xmas", "newyear", "diwali"];
var SEASONAL_THEMES = ["xmas", "newyear", "diwali"];
var DIWALI_DATES = [
  "2025-10-20",
  "2026-11-8",
  "2027-10-29",
  "2028-10-17",
  "2029-11-5",
  "2030-10-26",
  "2031-11-14",
  "2032-11-2",
  "2033-10-22",
  "2034-11-10",
  "2035-10-30"
];
function seasonalTheme(now = new Date) {
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const month = ist.getUTCMonth();
  const day = ist.getUTCDate();
  if (month === 11 && day === 25)
    return "xmas";
  if (month === 0 && day === 1)
    return "newyear";
  const key = ist.getUTCFullYear() + "-" + (month + 1) + "-" + day;
  if (DIWALI_DATES.includes(key))
    return "diwali";
  return null;
}
var DEFAULT_SEASON_BASE = "green";
var SITE_TEMPLATES = ["neon", "spotlight", "compact", "list", "allmods", "adhu"];
var SITE_EFFECTS = ["mass", "spark", "off"];
var SITE_FX = ["snow", "crackers", "off"];
var SITE_CARD_STYLES = ["neon", "glass", "flat", "outline"];
var json2 = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers
  }
});
var schemaReady;
function ensureSchema(db) {
  if (!schemaReady) {
    schemaReady = db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS mods (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            platform TEXT NOT NULL,
            date TEXT NOT NULL,
            cover TEXT NOT NULL,
            descr TEXT NOT NULL,
            download TEXT,
            host TEXT,
            post TEXT,
            video TEXT,
            password INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
          )`),
      db.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)"),
      db.prepare(`CREATE TABLE IF NOT EXISTS mod_extras (
            mod_id TEXT PRIMARY KEY,
            paid INTEGER NOT NULL DEFAULT 0,
            price TEXT,
            contact TEXT
          )`),
      db.prepare("CREATE TABLE IF NOT EXISTS mod_unlock (mod_id TEXT PRIMARY KEY, code TEXT NOT NULL)"),
      db.prepare(`CREATE TABLE IF NOT EXISTS visitor_user (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          created_at TEXT NOT NULL
        )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS visitor_session (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          expires_at TEXT NOT NULL
        )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS visitor_reset (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          expires_at TEXT NOT NULL
        )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS visitor_wishlist (
          user_id TEXT NOT NULL,
          mod_id TEXT NOT NULL,
          created_at TEXT NOT NULL,
          PRIMARY KEY (user_id, mod_id)
        )`)
    ]).then(async () => {
      await db.prepare("ALTER TABLE visitor_user ADD COLUMN last_login_at TEXT").run().catch(() => {});
      await db.prepare("ALTER TABLE visitor_user ADD COLUMN login_count INTEGER NOT NULL DEFAULT 0").run().catch(() => {});
      await db.prepare("ALTER TABLE visitor_user ADD COLUMN yt_channel TEXT").run().catch(() => {});
    }).catch((err) => {
      schemaReady = undefined;
      throw err;
    });
  }
  return schemaReady;
}
var rowToMod = (r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  platform: r.platform,
  date: r.date,
  cover: r.cover,
  desc: r.descr,
  download: r.download || "",
  host: r.host || "",
  post: r.post || null,
  video: r.video || null,
  password: !!r.password,
  paid: !!r.paid,
  price: r.price || "",
  contact: r.contact || "",
  unlockCode: r.unlock_code || ""
});
var SELECT_MODS = `SELECT m.*, e.paid AS paid, e.price AS price, e.contact AS contact, u.code AS unlock_code
  FROM mods m LEFT JOIN mod_extras e ON e.mod_id = m.id LEFT JOIN mod_unlock u ON u.mod_id = m.id`;
var UNLOCK_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function generateUnlockCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let out = "";
  for (let i = 0;i < 8; i++) {
    out += UNLOCK_ALPHABET[bytes[i] % UNLOCK_ALPHABET.length];
    if (i === 3)
      out += "-";
  }
  return out;
}
var normalizeUnlockCode = (v) => typeof v === "string" ? v.toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
function formatUnlockCode(code) {
  const c = normalizeUnlockCode(code);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}
var str = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
var isHttpUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};
function detectImage(bytes) {
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
    return { ext: "jpg", type: "image/jpeg" };
  }
  if (bytes.length >= 8 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
    return { ext: "png", type: "image/png" };
  }
  if (bytes.length >= 12 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80) {
    return { ext: "webp", type: "image/webp" };
  }
  return null;
}
function detectVideo(bytes) {
  if (bytes.length >= 12 && bytes[4] === 102 && bytes[5] === 116 && bytes[6] === 121 && bytes[7] === 112) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand.toLowerCase().startsWith("qt"))
      return { ext: "mov", type: "video/quicktime" };
    return { ext: "mp4", type: "video/mp4" };
  }
  if (bytes.length >= 4 && bytes[0] === 26 && bytes[1] === 69 && bytes[2] === 223 && bytes[3] === 163) {
    return { ext: "webm", type: "video/webm" };
  }
  return null;
}
function readModBody(body) {
  const title = str(body.title, 90);
  const category = str(body.category, 40);
  const platform = CATEGORIES[category];
  const date = str(body.date, 24);
  const desc = str(body.desc, 600);
  const download = str(body.download, 500);
  const host = str(body.host, 40) || "Download";
  const post = str(body.post, 500);
  const video = str(body.video, 500);
  const cover = str(body.cover, 120);
  const password = body.password ? 1 : 0;
  const paid = body.paid ? 1 : 0;
  const price = paid ? str(body.price, 30) : "";
  const contact = paid ? str(body.contact, 120) : "";
  let unlockCode = "";
  if (paid) {
    const given = normalizeUnlockCode(body.unlockCode);
    if (given && given.length < 4)
      return { error: "Unlock code must be at least 4 letters or numbers." };
    if (given.length > 16)
      return { error: "Unlock code is too long. Max 16 characters." };
    unlockCode = given ? formatUnlockCode(given) : generateUnlockCode();
  }
  if (title.length < 2)
    return { error: "Enter a mod title." };
  if (!platform)
    return { error: "Choose a category." };
  if (date.length < 2)
    return { error: "Enter the release date." };
  if (desc.length < 2)
    return { error: "Enter a description." };
  if (!isHttpUrl(download))
    return { error: "Download link must start with http:// or https://." };
  if (post && !isHttpUrl(post))
    return { error: "Blog post link must start with http:// or https://." };
  if (video && !isHttpUrl(video))
    return { error: "Video link must start with http:// or https://." };
  if (!COVER_URL_RE.test(cover))
    return { error: "Upload a cover image first." };
  if (paid && !price)
    return { error: "Enter the price for the paid mod." };
  if (paid && !contact)
    return { error: "Enter the payment number or UPI ID for the paid mod." };
  return { values: { title, category, platform, date, desc, download, host, post, video, cover, password, paid, price, contact, unlockCode } };
}
async function getSetting(db, key) {
  const row = await db.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first();
  return row ? row.value : null;
}
async function handleApi(request, env, auth) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const db = env.DB;
  if (!db || !env.FILES || !auth) {
    return json2({ error: "Server storage is not ready yet. Try again after the next deploy." }, 503);
  }
  await ensureSchema(db);
  const ownerSub = () => getSetting(db, "owner_sub");
  const admin2Sub = () => getSetting(db, "admin2_sub");
  async function roleOf(user) {
    if (!user)
      return { isOwner: false, isAdmin: false };
    const owner = await ownerSub();
    const second = await admin2Sub();
    const isOwner = !!(owner && user.sub === owner);
    const isAdmin = isOwner || !!(second && user.sub === second);
    return { isOwner, isAdmin };
  }
  async function requireAdmin() {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) {
      return { error: json2({ error: "This request must come from the site." }, 403) };
    }
    const user = await auth.getUser(request);
    if (!user)
      return { error: json2({ error: "Sign in required." }, 401) };
    const role = await roleOf(user);
    if (!role.isAdmin) {
      return { error: json2({ error: "Only the site owner or the second admin can do this." }, 403) };
    }
    return { user, role };
  }
  async function requireOwner() {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) {
      return { error: json2({ error: "This request must come from the site." }, 403) };
    }
    const user = await auth.getUser(request);
    if (!user)
      return { error: json2({ error: "Sign in required." }, 401) };
    const owner = await ownerSub();
    if (!owner || owner !== user.sub) {
      return { error: json2({ error: "Only the site owner can do this." }, 403) };
    }
    return { user };
  }
  async function hashPassword(password, salt) {
    const enc = new TextEncoder;
    const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(salt), iterations: 1e5, hash: "SHA-256" }, key, 256);
    const bytes = new Uint8Array(bits);
    let bin = "";
    for (let i = 0;i < bytes.length; i++)
      bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function randomToken() {
    const a = new Uint8Array(32);
    crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function generateResetCode() {
    const alpha = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = crypto.getRandomValues(new Uint8Array(10));
    let out = "";
    for (let i = 0;i < 10; i++)
      out += alpha[bytes[i] % alpha.length];
    return out;
  }
  async function getVisitorUser(request) {
    const cookie = request.headers.get("Cookie") || "";
    const m = cookie.match(/(?:^|;\s*)session=([^;]+)/);
    if (!m)
      return null;
    const token = decodeURIComponent(m[1]);
    const row = await db.prepare("SELECT u.id, u.email FROM visitor_session s JOIN visitor_user u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?").bind(token, new Date().toISOString()).first();
    if (!row)
      return null;
    return { sub: "visitor:" + row.id, email: row.email, name: row.email, isVisitor: true };
  }
  async function requireVisitor(request, checkOrigin = true) {
    if (checkOrigin && !isSameOriginRequest(request, env.APP_ORIGIN)) {
      return { error: json2({ error: "This request must come from the site." }, 403) };
    }
    const visitor = await getVisitorUser(request);
    if (!visitor)
      return { error: json2({ error: "Visitor sign in required." }, 401) };
    return { user: { id: visitor.sub.slice("visitor:".length), email: visitor.email } };
  }
  async function wishlistOf(userId) {
    const { results } = await db.prepare("SELECT mod_id FROM visitor_wishlist WHERE user_id = ? ORDER BY created_at DESC").bind(userId).all();
    return (results || []).map((r) => r.mod_id);
  }
  async function currentUser(request) {
    const fu = await auth.getUser(request).catch(() => null);
    if (fu)
      return fu;
    return await getVisitorUser(request);
  }
  function sessionCookie(token, maxAge, secure) {
    const parts = [`session=${token}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`];
    if (secure)
      parts.push("Secure");
    return parts.join("; ");
  }
  const secureCookie = new URL(request.url).protocol === "https:";
  if (path === "/api/auth/register" && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return json2({ error: "Enter a valid email." }, 400);
    if (password.length < 6)
      return json2({ error: "Password must be at least 6 characters." }, 400);
    const existing = await db.prepare("SELECT id FROM visitor_user WHERE email = ?").bind(email).first();
    if (existing)
      return json2({ error: "An account with this email already exists. Sign in instead." }, 409);
    const id = crypto.randomUUID();
    const salt = randomToken();
    const hash = await hashPassword(password, salt);
    const now = new Date().toISOString();
    await db.prepare("INSERT INTO visitor_user (id, email, password_hash, salt, created_at, last_login_at, login_count) VALUES (?, ?, ?, ?, ?, ?, 1)").bind(id, email, hash, salt, now, now).run();
    const token = randomToken();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.prepare("INSERT INTO visitor_session (token, user_id, expires_at) VALUES (?, ?, ?)").bind(token, id, expires).run();
    return json2({ user: { email, name: email, isVisitor: true } }, 200, { "Set-Cookie": sessionCookie(token, 30 * 24 * 60 * 60, secureCookie) });
  }
  if (path === "/api/auth/login" && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const row = await db.prepare("SELECT id, password_hash, salt FROM visitor_user WHERE email = ?").bind(email).first();
    if (!row)
      return json2({ error: "No account found for this email." }, 401);
    const hash = await hashPassword(password, row.salt);
    if (hash !== row.password_hash)
      return json2({ error: "Wrong password." }, 401);
    const token = randomToken();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.batch([
      db.prepare("INSERT INTO visitor_session (token, user_id, expires_at) VALUES (?, ?, ?)").bind(token, row.id, expires),
      db.prepare("UPDATE visitor_user SET last_login_at = ?, login_count = COALESCE(login_count, 0) + 1 WHERE id = ?").bind(new Date().toISOString(), row.id)
    ]);
    return json2({ user: { email, name: email, isVisitor: true } }, 200, { "Set-Cookie": sessionCookie(token, 30 * 24 * 60 * 60, secureCookie) });
  }
  if (path === "/api/auth/logout" && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    const cookie = request.headers.get("Cookie") || "";
    const m = cookie.match(/(?:^|;\s*)session=([^;]+)/);
    if (m)
      await db.prepare("DELETE FROM visitor_session WHERE token = ?").bind(decodeURIComponent(m[1])).run();
    return json2({ ok: true }, 200, { "Set-Cookie": "session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" + (secureCookie ? "; Secure" : "") });
  }
  if (path === "/api/auth/forgot" && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const email = String(body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return json2({ error: "Enter a valid email." }, 400);
    const row = await db.prepare("SELECT id FROM visitor_user WHERE email = ?").bind(email).first();
    if (!row)
      return json2({ error: "No account found for this email." }, 404);
    await db.prepare("DELETE FROM visitor_reset WHERE user_id = ?").bind(row.id).run();
    const code = generateResetCode();
    const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    await db.prepare("INSERT INTO visitor_reset (token, user_id, expires_at) VALUES (?, ?, ?)").bind(code, row.id, expires).run();
    return json2({ ok: true, email, token: code }, 200);
  }
  if (path === "/api/auth/reset" && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const email = String(body.email || "").trim().toLowerCase();
    const token = String(body.token || "").trim().toUpperCase();
    const password = String(body.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return json2({ error: "Enter a valid email." }, 400);
    if (!token)
      return json2({ error: "Enter the reset code." }, 400);
    if (password.length < 6)
      return json2({ error: "Password must be at least 6 characters." }, 400);
    const user = await db.prepare("SELECT id FROM visitor_user WHERE email = ?").bind(email).first();
    if (!user)
      return json2({ error: "No account found for this email." }, 404);
    const reset = await db.prepare("SELECT token, expires_at FROM visitor_reset WHERE token = ? AND user_id = ?").bind(token, user.id).first();
    if (!reset)
      return json2({ error: "Invalid or expired reset code." }, 400);
    if (new Date(reset.expires_at).getTime() <= Date.now()) {
      await db.prepare("DELETE FROM visitor_reset WHERE token = ?").bind(token).run();
      return json2({ error: "Reset code has expired. Request a new one." }, 400);
    }
    const salt = randomToken();
    const hash = await hashPassword(password, salt);
    await db.batch([
      db.prepare("UPDATE visitor_user SET password_hash = ?, salt = ? WHERE id = ?").bind(hash, salt, user.id),
      db.prepare("DELETE FROM visitor_reset WHERE user_id = ?").bind(user.id)
    ]);
    const sessionToken = randomToken();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.prepare("INSERT INTO visitor_session (token, user_id, expires_at) VALUES (?, ?, ?)").bind(sessionToken, user.id, expires).run();
    return json2({ user: { email, name: email, isVisitor: true } }, 200, { "Set-Cookie": sessionCookie(sessionToken, 30 * 24 * 60 * 60, secureCookie) });
  }
  if (path === "/api/profile" && method === "GET") {
    const gate = await requireVisitor(request, false);
    if (gate.error)
      return gate.error;
    const row = await db.prepare("SELECT email, created_at, yt_channel FROM visitor_user WHERE id = ?").bind(gate.user.id).first();
    if (!row)
      return json2({ error: "Account not found." }, 404);
    return json2({ profile: { email: row.email, createdAt: row.created_at, ytChannel: row.yt_channel || "" }, wishlist: await wishlistOf(gate.user.id) }, 200, { "Cache-Control": "no-store" });
  }
  if (path === "/api/profile" && method === "POST") {
    const gate = await requireVisitor(request);
    if (gate.error)
      return gate.error;
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    let value = String(body.ytChannel || "").trim();
    let link = "";
    if (value) {
      if (value.length > 300)
        return json2({ error: "Channel link is too long." }, 400);
      if (value.startsWith("@"))
        value = "https://www.youtube.com/" + value;
      else if (!/^https?:\/\//i.test(value))
        value = "https://" + value;
      let u;
      try {
        u = new URL(value);
      } catch {
        u = null;
      }
      if (!u)
        return json2({ error: "Enter a valid YouTube channel link." }, 400);
      const host = u.hostname.toLowerCase().replace(/^(www\.|m\.)/, "");
      if (host !== "youtube.com" && host !== "youtu.be")
        return json2({ error: "Enter a valid YouTube channel link." }, 400);
      if (!u.pathname || u.pathname === "/")
        return json2({ error: "Enter a valid YouTube channel link." }, 400);
      link = "https://" + u.hostname + u.pathname.replace(/\/+$/, "") + u.search;
    }
    await db.prepare("UPDATE visitor_user SET yt_channel = ? WHERE id = ?").bind(link || null, gate.user.id).run();
    return json2({ ok: true, ytChannel: link });
  }
  if (path === "/api/profile/password" && method === "POST") {
    const gate = await requireVisitor(request);
    if (gate.error)
      return gate.error;
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const current = String(body.current || "");
    const next = String(body.next || "");
    if (!current)
      return json2({ error: "Enter your current password." }, 400);
    if (next.length < 6)
      return json2({ error: "New password must be at least 6 characters." }, 400);
    if (next === current)
      return json2({ error: "New password must be different from the current password." }, 400);
    const row = await db.prepare("SELECT password_hash, salt FROM visitor_user WHERE id = ?").bind(gate.user.id).first();
    if (!row)
      return json2({ error: "Account not found." }, 404);
    const currentHash = await hashPassword(current, row.salt);
    if (currentHash !== row.password_hash)
      return json2({ error: "Current password is wrong." }, 403);
    const salt = randomToken();
    const hash = await hashPassword(next, salt);
    const cookie = request.headers.get("Cookie") || "";
    const m = cookie.match(/(?:^|;\s*)session=([^;]+)/);
    const keepToken = m ? decodeURIComponent(m[1]) : "";
    await db.batch([
      db.prepare("UPDATE visitor_user SET password_hash = ?, salt = ? WHERE id = ?").bind(hash, salt, gate.user.id),
      db.prepare("DELETE FROM visitor_session WHERE user_id = ? AND token != ?").bind(gate.user.id, keepToken)
    ]);
    return json2({ ok: true });
  }
  if (path === "/api/wishlist" && method === "GET") {
    const gate = await requireVisitor(request, false);
    if (gate.error)
      return gate.error;
    return json2({ wishlist: await wishlistOf(gate.user.id) }, 200, { "Cache-Control": "no-store" });
  }
  if (path === "/api/wishlist" && method === "POST") {
    const gate = await requireVisitor(request);
    if (gate.error)
      return gate.error;
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const modId = String(body.modId || "");
    if (!MOD_ID_RE.test(modId))
      return json2({ error: "Bad mod id." }, 400);
    await db.prepare("INSERT OR IGNORE INTO visitor_wishlist (user_id, mod_id, created_at) VALUES (?, ?, ?)").bind(gate.user.id, modId, new Date().toISOString()).run();
    return json2({ ok: true, wishlist: await wishlistOf(gate.user.id) });
  }
  if (path.startsWith("/api/wishlist/") && method === "DELETE") {
    const gate = await requireVisitor(request);
    if (gate.error)
      return gate.error;
    const modId = decodeURIComponent(path.slice("/api/wishlist/".length));
    if (!MOD_ID_RE.test(modId))
      return json2({ error: "Bad mod id." }, 400);
    await db.prepare("DELETE FROM visitor_wishlist WHERE user_id = ? AND mod_id = ?").bind(gate.user.id, modId).run();
    return json2({ ok: true, wishlist: await wishlistOf(gate.user.id) });
  }
  if (path === "/api/visitors" && method === "GET") {
    const gate = await requireAdmin();
    if (gate.error)
      return gate.error;
    const now = new Date().toISOString();
    const { results } = await db.prepare(`SELECT u.id, u.email, u.created_at, u.last_login_at, u.login_count, u.yt_channel,
        (SELECT COUNT(*) FROM visitor_session s WHERE s.user_id = u.id AND s.expires_at > ?) AS active_sessions
       FROM visitor_user u ORDER BY COALESCE(u.last_login_at, u.created_at) DESC`).bind(now).all();
    return json2({ visitors: results || [] }, 200, { "Cache-Control": "no-store" });
  }
  if (path.startsWith("/api/visitors/") && method === "DELETE") {
    const gate = await requireOwner();
    if (gate.error)
      return gate.error;
    const id = decodeURIComponent(path.slice("/api/visitors/".length));
    await db.prepare("DELETE FROM visitor_session WHERE user_id = ?").bind(id).run();
    await db.prepare("DELETE FROM visitor_wishlist WHERE user_id = ?").bind(id).run();
    await db.prepare("DELETE FROM visitor_user WHERE id = ?").bind(id).run();
    return json2({ ok: true }, 200);
  }
  if (path === "/api/mods" && method === "GET") {
    const user = await currentUser(request);
    if (!user)
      return json2({ error: "Sign in required." }, 401);
    const role = await roleOf(user);
    const isOwner = role.isAdmin;
    const { results } = await db.prepare(`${SELECT_MODS} ORDER BY m.created_at DESC`).all();
    const rows = results || [];
    if (isOwner) {
      const missing = rows.filter((r) => r.paid && !r.unlock_code);
      if (missing.length) {
        const stmts = [];
        for (const r of missing) {
          const code = generateUnlockCode();
          r.unlock_code = code;
          stmts.push(db.prepare("INSERT OR REPLACE INTO mod_unlock (mod_id, code) VALUES (?, ?)").bind(r.id, code));
        }
        await db.batch(stmts);
      }
      return json2({ mods: rows.map(rowToMod) }, 200, { "Cache-Control": "no-store" });
    }
    const mods = rows.map((r) => {
      const m = rowToMod(r);
      delete m.unlockCode;
      if (m.paid)
        m.download = "";
      return m;
    });
    return json2({ mods }, 200, { "Cache-Control": "no-store" });
  }
  if (path.startsWith("/api/cover/")) {
    if (method !== "GET" && method !== "HEAD")
      return json2({ error: "Method not allowed." }, 405);
    const key = decodeURIComponent(path.slice("/api/cover/".length));
    if (!COVER_KEY_RE.test(key))
      return new Response("Not found", { status: 404 });
    const obj = await env.FILES.get(key);
    if (!obj)
      return new Response("Not found", { status: 404 });
    const headers = new Headers;
    headers.set("Content-Type", obj.httpMetadata?.contentType || "application/octet-stream");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set("X-Content-Type-Options", "nosniff");
    if (obj.httpEtag)
      headers.set("ETag", obj.httpEtag);
    return new Response(method === "HEAD" ? null : obj.body, { status: 200, headers });
  }
  if (path.startsWith("/api/video/")) {
    if (method !== "GET" && method !== "HEAD")
      return json2({ error: "Method not allowed." }, 405);
    const key = decodeURIComponent(path.slice("/api/video/".length));
    if (!VIDEO_KEY_RE.test(key))
      return new Response("Not found", { status: 404 });
    const obj = await env.FILES.get(key);
    if (!obj)
      return new Response("Not found", { status: 404 });
    const headers = new Headers;
    headers.set("Content-Type", obj.httpMetadata?.contentType || "application/octet-stream");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set("X-Content-Type-Options", "nosniff");
    if (obj.httpEtag)
      headers.set("ETag", obj.httpEtag);
    headers.set("Accept-Ranges", "bytes");
    return new Response(method === "HEAD" ? null : obj.body, { status: 200, headers });
  }
  if (path === "/api/site" && method === "GET") {
    const theme = await getSetting(db, "theme");
    const template = await getSetting(db, "template");
    const effect = await getSetting(db, "effect");
    const fxRaw = await getSetting(db, "fx");
    const oldSnow = await getSetting(db, "snow");
    const cardStyleRaw = await getSetting(db, "cardStyle");
    let fx = "snow";
    if (SITE_FX.includes(fxRaw))
      fx = fxRaw;
    else if (oldSnow === "off")
      fx = "off";
    const savedRaw = SITE_THEMES.includes(theme) ? theme : "neon";
    const baseRaw = await getSetting(db, "themeBase");
    const baseTheme = SITE_THEMES.includes(baseRaw) && !SEASONAL_THEMES.includes(baseRaw) ? baseRaw : SEASONAL_THEMES.includes(savedRaw) ? DEFAULT_SEASON_BASE : savedRaw;
    const savedTheme = SEASONAL_THEMES.includes(savedRaw) ? baseTheme : savedRaw;
    const seasonal = seasonalTheme();
    return json2({
      theme: seasonal || savedTheme,
      savedTheme,
      seasonal,
      template: SITE_TEMPLATES.includes(template) ? template : "neon",
      effect: SITE_EFFECTS.includes(effect) ? effect : "mass",
      fx,
      cardStyle: SITE_CARD_STYLES.includes(cardStyleRaw) ? cardStyleRaw : "neon"
    });
  }
  if (path === "/api/site" && method === "PUT") {
    const gate = await requireOwner();
    if (gate.error)
      return gate.error;
    let body;
    try {
      body = await request.json();
    } catch {
      return json2({ error: "Bad request body." }, 400);
    }
    const currentTheme = await getSetting(db, "theme");
    const currentThemeBase = await getSetting(db, "themeBase");
    const storedTheme = SITE_THEMES.includes(currentTheme) ? currentTheme : "neon";
    const storedBase = SITE_THEMES.includes(currentThemeBase) && !SEASONAL_THEMES.includes(currentThemeBase) ? currentThemeBase : SEASONAL_THEMES.includes(storedTheme) ? DEFAULT_SEASON_BASE : storedTheme;
    let theme = storedTheme;
    let themeBase = storedBase;
    if (body && body.theme !== undefined) {
      const chosen = SITE_THEMES.includes(body.theme) ? body.theme : "neon";
      if (SEASONAL_THEMES.includes(chosen)) {
        theme = chosen;
        themeBase = !SEASONAL_THEMES.includes(storedTheme) ? storedTheme : storedBase;
      } else {
        theme = chosen;
        themeBase = chosen;
      }
    }
    const currentTemplate = await getSetting(db, "template");
    const currentEffect = await getSetting(db, "effect");
    const currentFxRaw = await getSetting(db, "fx");
    const oldSnowRow = await getSetting(db, "snow");
    const currentCardStyle = await getSetting(db, "cardStyle");
    const currentFx = SITE_FX.includes(currentFxRaw) ? currentFxRaw : oldSnowRow === "off" ? "off" : "snow";
    const template = body && body.template !== undefined ? SITE_TEMPLATES.includes(body.template) ? body.template : "neon" : SITE_TEMPLATES.includes(currentTemplate) ? currentTemplate : "neon";
    const effect = body && body.effect !== undefined ? SITE_EFFECTS.includes(body.effect) ? body.effect : "mass" : SITE_EFFECTS.includes(currentEffect) ? currentEffect : "mass";
    const fx = body && body.fx !== undefined ? SITE_FX.includes(body.fx) ? body.fx : "snow" : currentFx;
    const cardStyle = body && body.cardStyle !== undefined ? SITE_CARD_STYLES.includes(body.cardStyle) ? body.cardStyle : "neon" : SITE_CARD_STYLES.includes(currentCardStyle) ? currentCardStyle : "neon";
    await db.batch([
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("theme", theme),
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("themeBase", themeBase),
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("template", template),
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("effect", effect),
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("fx", fx),
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("cardStyle", cardStyle)
    ]);
    const base = SEASONAL_THEMES.includes(theme) ? themeBase : theme;
    return json2({ ok: true, theme: seasonalTheme() || base, savedTheme: base, template, effect, fx, cardStyle });
  }
  if (path === "/api/admin/me" && method === "GET") {
    const user = await currentUser(request);
    const owner = await ownerSub();
    const second = await admin2Sub();
    const role = await roleOf(user && !user.isVisitor ? user : null);
    return json2({
      user: user ? { name: user.name || user.email || "", email: user.email || "", isVisitor: !!user.isVisitor } : null,
      isOwner: role.isOwner,
      isAdmin: role.isAdmin,
      hasOwner: !!owner,
      hasAdmin2: !!second
    });
  }
  if (path === "/api/admin2/claim" && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    const user = await auth.getUser(request);
    if (!user)
      return json2({ error: "Sign in first." }, 401);
    let body = {};
    try {
      body = await request.json();
    } catch {}
    const code = str(body && body.code, 80);
    if (!code || code !== SECOND_ADMIN_CODE)
      return json2({ error: "Wrong second admin code." }, 403);
    const owner = await ownerSub();
    const existing = await admin2Sub();
    const isOwner = !!(owner && user.sub === owner);
    if (existing && existing !== user.sub && !isOwner) {
      return json2({ error: "A second admin is already set on this site." }, 409);
    }
    await db.batch([
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("admin2_sub", user.sub),
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind("admin2_name", user.name || "")
    ]);
    return json2({ ok: true, isAdmin: true });
  }
  if (path === "/api/owner/claim" && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    const user = await auth.getUser(request);
    if (!user)
      return json2({ error: "Sign in first." }, 401);
    if (await ownerSub())
      return json2({ error: "The owner is already set on this site." }, 409);
    let body = {};
    try {
      body = await request.json();
    } catch {}
    const code = str(body && body.code, 80);
    if (!code || code !== OWNER_CLAIM_CODE)
      return json2({ error: "Wrong claim code." }, 403);
    try {
      await db.prepare("INSERT INTO settings (key, value) VALUES ('owner_sub', ?)").bind(user.sub).run();
    } catch {
      return json2({ error: "The owner is already set on this site." }, 409);
    }
    await db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('owner_name', ?)").bind(user.name || "").run();
    return json2({ ok: true, isOwner: true });
  }
  if (path === "/api/upload" && method === "POST") {
    const gate = await requireAdmin();
    if (gate.error)
      return gate.error;
    const declared = Number(request.headers.get("content-length") || 0);
    if (declared > MAX_COVER_BYTES)
      return json2({ error: "Image is too large. Max 5 MB." }, 413);
    const buf = await request.arrayBuffer();
    if (!buf.byteLength)
      return json2({ error: "No image received." }, 400);
    if (buf.byteLength > MAX_COVER_BYTES)
      return json2({ error: "Image is too large. Max 5 MB." }, 413);
    const detected = detectImage(new Uint8Array(buf));
    if (!detected)
      return json2({ error: "Upload a JPG, PNG or WebP image." }, 415);
    const key = `covers/${crypto.randomUUID()}.${detected.ext}`;
    await env.FILES.put(key, buf, {
      httpMetadata: { contentType: detected.type, cacheControl: "public, max-age=31536000, immutable" }
    });
    return json2({ ok: true, url: `/api/cover/${key}`, key }, 201);
  }
  if (path === "/api/upload-video" && method === "POST") {
    const gate = await requireAdmin();
    if (gate.error)
      return gate.error;
    const declared = Number(request.headers.get("content-length") || 0);
    if (declared > MAX_VIDEO_BYTES)
      return json2({ error: "Video is too large. Max 50 MB." }, 413);
    const buf = await request.arrayBuffer();
    if (!buf.byteLength)
      return json2({ error: "No video received." }, 400);
    if (buf.byteLength > MAX_VIDEO_BYTES)
      return json2({ error: "Video is too large. Max 50 MB." }, 413);
    const detected = detectVideo(new Uint8Array(buf));
    if (!detected)
      return json2({ error: "Upload an MP4, WebM or MOV video." }, 415);
    const key = `videos/${crypto.randomUUID()}.${detected.ext}`;
    await env.FILES.put(key, buf, {
      httpMetadata: { contentType: detected.type, cacheControl: "public, max-age=31536000, immutable" }
    });
    return json2({ ok: true, url: `/api/video/${key}`, key }, 201);
  }
  if (path === "/api/mods" && method === "POST") {
    const gate = await requireAdmin();
    if (gate.error)
      return gate.error;
    let body;
    try {
      body = await request.json();
    } catch {
      return json2({ error: "Bad request body." }, 400);
    }
    const parsed = readModBody(body);
    if (parsed.error)
      return json2({ error: parsed.error }, 400);
    const v = parsed.values;
    const slugBase = v.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "mod";
    let id = "";
    for (let i = 0;i < 5; i++) {
      const candidate = `${slugBase}-${crypto.randomUUID().replace(/-/g, "").slice(0, 6)}`;
      const exists = await db.prepare("SELECT id FROM mods WHERE id = ?").bind(candidate).first();
      if (!exists) {
        id = candidate;
        break;
      }
    }
    if (!id)
      return json2({ error: "Could not create a mod id. Try again." }, 500);
    const createdAt = new Date().toISOString();
    const stmts = [
      db.prepare(`INSERT INTO mods (id, title, category, platform, date, cover, descr, download, host, post, video, password, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(id, v.title, v.category, v.platform, v.date, v.cover, v.desc, v.download, v.host, v.post || null, v.video || null, v.password, createdAt),
      db.prepare("INSERT OR REPLACE INTO mod_extras (mod_id, paid, price, contact) VALUES (?, ?, ?, ?)").bind(id, v.paid, v.price || null, v.contact || null)
    ];
    if (v.paid && v.unlockCode) {
      stmts.push(db.prepare("INSERT OR REPLACE INTO mod_unlock (mod_id, code) VALUES (?, ?)").bind(id, v.unlockCode));
    }
    await db.batch(stmts);
    const row = await db.prepare(`${SELECT_MODS} WHERE m.id = ?`).bind(id).first();
    return json2({ ok: true, mod: rowToMod(row) }, 201);
  }
  if (path.startsWith("/api/mods/") && path.endsWith("/unlock") && method === "POST") {
    if (!isSameOriginRequest(request, env.APP_ORIGIN))
      return json2({ error: "This request must come from the site." }, 403);
    const id = decodeURIComponent(path.slice("/api/mods/".length, -"/unlock".length));
    if (!MOD_ID_RE.test(id))
      return json2({ error: "Bad mod id." }, 400);
    let body = {};
    try {
      body = await request.json();
    } catch {}
    const given = normalizeUnlockCode(body && body.code);
    if (!given)
      return json2({ error: "Enter the unlock code first." }, 400);
    const row = await db.prepare(`${SELECT_MODS} WHERE m.id = ?`).bind(id).first();
    if (!row)
      return json2({ error: "Mod not found." }, 404);
    if (!row.paid)
      return json2({ error: "This mod is free." }, 400);
    const expected = normalizeUnlockCode(row.unlock_code);
    if (!expected || given !== expected) {
      return json2({ error: "Wrong unlock code. Check the code we sent you after payment." }, 403);
    }
    return json2({ ok: true, download: row.download, host: row.host || "Download" });
  }
  if (path.startsWith("/api/mods/") && method === "PUT") {
    const gate = await requireAdmin();
    if (gate.error)
      return gate.error;
    const id = decodeURIComponent(path.slice("/api/mods/".length));
    if (!MOD_ID_RE.test(id))
      return json2({ error: "Bad mod id." }, 400);
    const existing = await db.prepare("SELECT * FROM mods WHERE id = ?").bind(id).first();
    if (!existing)
      return json2({ error: "Mod not found." }, 404);
    let body;
    try {
      body = await request.json();
    } catch {
      return json2({ error: "Bad request body." }, 400);
    }
    const parsed = readModBody(body);
    if (parsed.error)
      return json2({ error: parsed.error }, 400);
    const v = parsed.values;
    await db.batch([
      db.prepare(`UPDATE mods SET title = ?, category = ?, platform = ?, date = ?, cover = ?, descr = ?, download = ?, host = ?, post = ?, video = ?, password = ? WHERE id = ?`).bind(v.title, v.category, v.platform, v.date, v.cover, v.desc, v.download, v.host, v.post || null, v.video || null, v.password, id),
      db.prepare("INSERT OR REPLACE INTO mod_extras (mod_id, paid, price, contact) VALUES (?, ?, ?, ?)").bind(id, v.paid, v.price || null, v.contact || null),
      v.paid && v.unlockCode ? db.prepare("INSERT OR REPLACE INTO mod_unlock (mod_id, code) VALUES (?, ?)").bind(id, v.unlockCode) : db.prepare("DELETE FROM mod_unlock WHERE mod_id = ?").bind(id)
    ]);
    if (existing.cover !== v.cover && existing.cover && existing.cover.startsWith("/api/cover/")) {
      const oldKey = existing.cover.slice("/api/cover/".length);
      if (COVER_KEY_RE.test(oldKey)) {
        try {
          await env.FILES.delete(oldKey);
        } catch {}
      }
    }
    const row = await db.prepare(`${SELECT_MODS} WHERE m.id = ?`).bind(id).first();
    return json2({ ok: true, mod: rowToMod(row) });
  }
  if (path.startsWith("/api/mods/") && method === "DELETE") {
    const gate = await requireAdmin();
    if (gate.error)
      return gate.error;
    const id = decodeURIComponent(path.slice("/api/mods/".length));
    if (!MOD_ID_RE.test(id))
      return json2({ error: "Bad mod id." }, 400);
    const row = await db.prepare("SELECT * FROM mods WHERE id = ?").bind(id).first();
    if (!row)
      return json2({ error: "Mod not found." }, 404);
    await db.batch([
      db.prepare("DELETE FROM mods WHERE id = ?").bind(id),
      db.prepare("DELETE FROM mod_extras WHERE mod_id = ?").bind(id),
      db.prepare("DELETE FROM mod_unlock WHERE mod_id = ?").bind(id)
    ]);
    if (row.cover && row.cover.startsWith("/api/cover/")) {
      const key = row.cover.slice("/api/cover/".length);
      if (COVER_KEY_RE.test(key)) {
        try {
          await env.FILES.delete(key);
        } catch {}
      }
    }
    return json2({ ok: true });
  }
  return json2({ error: "Not found." }, 404);
}
async function serve(request, env) {
  return env.ASSETS.fetch(request);
}
var authInstance;
var wrappedHandler;
var wrappedEnv;
var worker_src_default = {
  async fetch(request, env) {
    const configured = !!(env.APP_ORIGIN && env.FREEBUFF_CLIENT_ID);
    if (!configured) {
      const url = new URL(request.url);
      if (url.pathname.startsWith("/api/")) {
        return json2({ error: "Login is not configured yet. Deploy the site again." }, 503);
      }
      return serve(request, env);
    }
    if (!authInstance || wrappedEnv !== env) {
      const baseUrl = env.APP_ORIGIN;
      authInstance = createFreebuffAuth({
        clientId: env.FREEBUFF_CLIENT_ID,
        issuer: env.FREEBUFF_ISSUER,
        baseUrl,
        allowInsecureLocalhost: /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(baseUrl)
      });
      const auth = authInstance;
      wrappedEnv = env;
      wrappedHandler = auth.wrap(async (req) => {
        const url = new URL(req.url);
        if (url.pathname.startsWith("/api/"))
          return handleApi(req, env, auth);
        return serve(req, env);
      });
    }
    return wrappedHandler(request, env);
  }
};
export {
  worker_src_default as default,
  handleApi
};
