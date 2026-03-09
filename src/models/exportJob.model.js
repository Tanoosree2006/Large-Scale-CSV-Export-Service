const jobs = new Map()

function createJob(job){
 jobs.set(job.exportId, job)
}

function getJob(id){
 return jobs.get(id)
}

function deleteJob(id){
 jobs.delete(id)
}

module.exports = {
 createJob,
 getJob,
 deleteJob
}