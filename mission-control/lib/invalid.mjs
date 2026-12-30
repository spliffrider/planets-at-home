export class Invalid extends Error {
  constructor(status,reason){
    super(reason);
    this.status=status;
    if(status===429)this.retryAfter=300;
  }
}
