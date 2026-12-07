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

export type Submission = {
  id: string
  status: string
  createdAt: string
  rejectionReason?: string
  user?: KycUser
}
