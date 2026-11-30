<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class HistoriqueStatut extends Model {
 protected $fillable=['colis_id','user_id','status','notes'];
 public function colis(){return $this->belongsTo(Colis::class);}
 public function user(){return $this->belongsTo(User::class);}
}
