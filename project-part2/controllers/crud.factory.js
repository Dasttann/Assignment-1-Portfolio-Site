const mongoose = require('mongoose');
const {pick}=require('../policy');
const fields=['title','firstname','lastname','email','completion','description','message'];
function validId(id) { return mongoose.Types.ObjectId.isValid(id); }
module.exports = function crudController(Model) {
  return {
    list: async (req,res,next) => { try { res.json(await Model.find().sort({createdAt:-1})); } catch(e){ next(e); } },
    get: async (req,res,next) => { try { if(!validId(req.params.id)) return res.status(400).json({message:'Invalid id'}); const x=await Model.findById(req.params.id); if(!x) return res.status(404).json({message:'Not found'}); res.json(x); } catch(e){ next(e); } },
    create: async (req,res,next) => { try { const x=await Model.create(pick(req.body,fields)); res.status(201).json(x); } catch(e){ e.status=400; next(e); } },
    update: async (req,res,next) => { try { if(!validId(req.params.id)) return res.status(400).json({message:'Invalid id'}); const x=await Model.findByIdAndUpdate(req.params.id, pick(req.body,fields), {new:true,runValidators:true}); if(!x) return res.status(404).json({message:'Not found'}); res.json(x); } catch(e){ e.status=400; next(e); } },
    remove: async (req,res,next) => { try { if(!validId(req.params.id)) return res.status(400).json({message:'Invalid id'}); const x=await Model.findByIdAndDelete(req.params.id); if(!x) return res.status(404).json({message:'Not found'}); res.json({message:'Deleted'}); } catch(e){ next(e); } },
    removeAll: async (req,res,next) => { try { const r=await Model.deleteMany({}); res.json({message:`Deleted ${r.deletedCount} record(s)`}); } catch(e){ next(e); } }
  };
};
