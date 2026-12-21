export type KycUser = {
  firstName?: string
  otherNames?: string
  lastName?: string
  username?: string
  email?: string
  phoneNumber?: string
  DOB?: string
  accountType?: string
  NIN?: string
  BVN?: string
}

export type KycChecks = {
  summary?: string
  faceMatch?: { status?: string; score?: number | null }
  idText?: { status?: string; ninFound?: boolean | null; bvnFound?: boolean | null; nameFound?: boolean | null }
  duplicates?: { status?: string; identityCount?: number; photoCount?: number }
  registry?: { status?: string; verified?: boolean }
}

export type Submission = {
  id: string
  status: string
  createdAt: string
  rejectionReason?: string
  checks?: KycChecks | null
  reviewedById?: string | null
  user?: KycUser
}
